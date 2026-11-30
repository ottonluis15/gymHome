'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')
require('../gymhome-app/catalog-data.js')
require('../gymhome-app/exercise-names.js')
require('../gymhome-app/catalog.js')
require('../gymhome-app/seed.js')
require('../gymhome-app/profile.js')
require('../gymhome-app/session.js')
const P = globalThis.GymHomeProfile
const S = globalThis.GymHomeSession
const date = '2026-11-22T12:00:00.000Z'
const rows = [
  { id: 'old-a', name: 'Flexão de braços', sets: 3, reps: 12, weight: 2.5 },
  { id: 'old-b', name: 'FLEXÃO DE BRAÇOS', sets: 1, reps: 6, weight: 4 }
]
function backup(version, profile) { return JSON.stringify({ app: 'GymHome', version, profile }) }
function legacy() {
  return { name: 'Ana', workouts: [{ id: 'ficha', name: 'Ficha A', days: [4, 1], exercises: rows }],
    history: [{ id: 'hist', name: 'Sessão antiga', completedAt: date, exercises: rows }] }
}
const migrate = () => P.deserialize(backup(1, legacy()))
const fresh = () => P.createProfile()

test('biblioteca independente, completa e com IDs e nomes únicos', () => {
  const ex = GymHomeSeed.initialExercises()
  assert.ok(ex.length >= 60)
  assert.equal(new Set(ex.map(x => x.id)).size, ex.length)
  assert.equal(new Set(ex.map(x => P.normalize(x.name))).size, ex.length)
  assert.deepEqual(new Set(ex.map(x => x.muscleGroup)), new Set(P.groups))
  assert.deepEqual(new Set(ex.map(x => x.equipment)), new Set(P.equipment))
  assert.ok(ex.every(x => !('sets' in x) && !('weight' in x) && !('reps' in x)))
  assert.ok(ex.some(x => x.type === 'time'))
  ex[0].name = 'Outro'
  assert.notEqual(fresh().exercises[0].name, 'Outro')
})

test('backup v1 com BOM reaproveita nomes sem acento/caixa e preserva cada prescrição', () => {
  const p = P.deserialize('\uFEFF' + backup(1, legacy()))
  const matches = p.exercises.filter(x => P.normalize(x.name) === 'flexao de bracos')
  assert.equal(matches.length, 1)
  assert.equal(matches[0].muscleGroup, '')
  assert.equal(matches[0].equipment, '')
  assert.equal(matches[0].type, 'reps')
  assert.deepEqual(p.workouts[0].days, [1, 4])
  assert.deepEqual(p.workouts[0].items, rows.map(({ sets, reps, weight }) => ({ exerciseId: matches[0].id, sets, reps, weight })))
  assert.equal(p.history[0].completedAt, date)
  assert.deepEqual(p.history[0].exercises.map(x => [x.name, x.setsDone, x.reps, x.weight]),
    rows.map(x => [x.name, x.sets, x.reps, x.weight]))
})

test('colisão de IDs entre fichas, cadastros históricos e seed não perde itens', () => {
  const v1 = legacy()
  v1.history[0].exercises = [{ ...rows[0], name: 'Histórico exclusivo' },
    { ...rows[1], id: 'base-prancha-isometrica', name: 'Outro movimento' }]
  const p = P.deserialize(backup(1, v1))
  assert.equal(p.exercises.filter(x => x.name === 'Histórico exclusivo').length, 1)
  assert.equal(new Set(p.exercises.map(x => x.id)).size, p.exercises.length)
  assert.deepEqual(P.deserialize(P.serialize(p)), p)
})

test('a versão 2 faz round-trip inclusive com biblioteca vazia, sem restaurar seed', () => {
  const p = { ...fresh(), exercises: [], onboardingSeen: true }
  assert.deepEqual(JSON.parse(P.serialize(p)), { app: 'GymHome', version: 2, profile: p })
  assert.deepEqual(P.deserialize(P.serialize(p)), p)
})

test('a exclusão remove referências repetidas e fichas vazias, preservando o histórico', () => {
  const p = migrate()
  const ref = p.workouts[0].items[0].exerciseId
  const other = p.exercises.find(x => x.id !== ref && x.type === 'reps')
  p.workouts.push({ ...p.workouts[0], id: 'outra', items: [...p.workouts[0].items,
    { exerciseId: other.id, sets: 2, reps: 8, weight: 1 }] })
  const next = P.removeExercise(p, ref)
  assert.deepEqual(next.workouts.map(x => x.id), ['outra'])
  assert.deepEqual(next.workouts[0].items.map(x => x.exerciseId), [other.id])
  assert.deepEqual(next.history, p.history)
  assert.equal(p.workouts.length, 2)
  assert.deepEqual(P.deserialize(P.serialize(next)), next)
})

test('rejeita arquivos inválidos e versões desconhecidas', () => {
  for (const raw of ['{}', 'null', '{', backup(3, fresh()), JSON.stringify({ app: 'Outro', version: 2, profile: fresh() })])
    assert.throws(() => P.deserialize(raw))
  for (const change of [
    p => { p.name = 'n'.repeat(61) }, p => { p.exercises[0].id = '<tag>' },
    p => { p.exercises.push(p.exercises[0]) }, p => { p.exercises[0].notes = 'n'.repeat(801) },
    p => { p.workouts[0].items[0].exerciseId = 'ausente' }, p => { p.workouts[0].items = [] },
    p => { p.workouts[0].restSeconds = -1 }, p => { p.workouts[0].days = [1, 1] },
    p => { p.history[0].completedAt = '2026-02-30T10:00:00.000Z' }, p => { p.history[0].exercises[0].setsDone = 0 },
    p => { p.workouts[0].items[0].reps = 1000 }, p => { p.workouts[0].items[0].weight = -1 },
    p => { p.history.push(p.history[0]) }, p => { p.onboardingSeen = 'true' }
  ]) {
    const p = migrate()
    change(p)
    assert.throws(() => P.deserialize(backup(2, p)))
  }
  const old = legacy()
  old.workouts[0].exercises = [rows[0], rows[0]]
  assert.throws(() => P.deserialize(backup(1, old)))
})

function timed() {
  const profile = fresh()
  const ref = profile.exercises.find(x => x.type === 'time')
  const w = { id: 'tempo', name: 'Tempo', days: [], restSeconds: 60,
    items: [{ exerciseId: ref.id, sets: 2, durationSeconds: 45, weight: 0 }] }
  profile.workouts.push(w)
  const run = S.beginSession(profile, w)
  run.timer = { kind: 'set', row: 0, set: 0, until: 45000, remaining: 0 }
  return { profile, w, run }
}

test('tempo exige 5 a 3600 segundos e não aceita repetições junto', () => {
  const { profile, w } = timed()
  for (const n of [4, 3601, 8.5, NaN]) {
    w.items[0].durationSeconds = n
    assert.throws(() => P.serialize(profile))
  }
  for (const n of [5, 3600]) {
    w.items[0].durationSeconds = n
    assert.deepEqual(P.deserialize(P.serialize(profile)).workouts[0], w)
  }
  w.items[0].reps = 12
  assert.throws(() => P.serialize(profile))
})

test('sessão recarregada completa apenas a série vencida e calcula o descanso desde o prazo original', () => {
  const { profile, run } = timed()
  const saved = S.readSession(JSON.stringify(run))
  assert.equal(S.advance(saved, 44999), '')
  assert.equal(S.advance(saved, 60000), 'Série concluída. Descanso iniciado.')
  assert.equal(saved.timer.until, 105000)
  assert.equal(S.remaining(saved.timer, 61000), 44000)
  assert.equal(S.advance(saved, 105000), 'Descanso concluído.')
  assert.equal(S.advance(saved, 120000), '')
  const snapshots = S.completed(saved)
  assert.equal(snapshots[0].setsDone, 1)
  assert.equal(snapshots[0].durationSeconds, 45)
  assert.equal(snapshots[0].type, 'time')
  profile.history.push({ id: saved.id, completedAt: date, name: saved.name, exercises: snapshots })
  profile.exercises.find(x => x.name === snapshots[0].name).name = 'Renomeado'
  assert.deepEqual(P.deserialize(P.serialize(profile)).history[0].exercises, snapshots)
})

test('aba suspensa durante série e descanso, pausa e rejeição de sessão corrompida', () => {
  const { run } = timed()
  const paused = S.readSession(JSON.stringify(run))
  paused.timer.until = null
  paused.timer.remaining = 1200
  assert.equal(S.advance(paused, 999999), '')
  assert.equal(S.remaining(paused.timer, 999999), 1200)
  assert.equal(S.advance(run, 300000), 'Série e descanso concluídos.')
  assert.equal(run.timer, null)
  assert.deepEqual(run.rows[0].done, [true, false])
  paused.timer.set = 99
  assert.throws(() => S.readSession(JSON.stringify(paused)))
})

test('catálogo de calistenia atualiza perfis anteriores uma vez e respeita edições e exclusões', () => {
  const additions = globalThis.GymHomeSeed.newExercises()
  const old = fresh()
  delete old.catalogVersion
  old.exercises = [{ ...additions[0], id: 'meu-cadastro', notes: 'Personalizado' }]
  const updated = P.deserialize(backup(2, old))
  assert.equal(updated.exercises.filter(ex => !ex.id.startsWith("ff-")).length, additions.length)
  assert.equal(updated.exercises[0].notes, 'Personalizado')
  assert.equal(updated.exercises.filter(ex => ex.id === 'base-flexao-de-bracos').length, 0)
  const after = P.removeExercise(updated, additions[1].id)
  assert.deepEqual(P.deserialize(P.serialize(after)), after)
})

test('planilha v2.9 conserva linhas, IDs, vídeos e metadados no backup e na reimportação', () => {
  const all = GymHomeCatalog.merge([], GymHomeCatalogRows)
  assert.equal(all.length, 3242)
  assert.equal(new Set(all.map(ex => ex.id)).size, all.length)
  assert.equal(all.filter(ex => ex.demo).length, 2013)
  assert.equal(all.filter(ex => ex.explanation).length, 950)
  assert.deepEqual(GymHomeCatalog.merge(all, GymHomeCatalogRows, true), all)
  const first = all[0]
  assert.equal(first.name, 'Inseto morto com bola suíça')
  assert.equal(first.demo, '5jDEulwWs04')
  assert.equal(first.explanation, 'Sa4ZWmnSC5o')
  assert.equal(first.difficulty, 'Iniciante')
  assert.equal(first.bodyRegion, 'Tronco')
  assert.equal(GymHomeCatalog.videoId('https://example.com/watch?v=' + first.demo), '')
  const profile = fresh()
  assert.deepEqual(P.deserialize(P.serialize(profile)), profile)
})
test('todas as traduções cabem no perfil e a revisão 3 preserva dados personalizados', () => {
  const all = GymHomeCatalog.merge([], GymHomeCatalogRows)
  for (const [index, ex] of all.entries()) {
    assert.notEqual(ex.name, GymHomeCatalogRows[index][0])
    assert.ok(ex.name.length <= 160, ex.name)
  }
  const [a, b] = all
  const profile = { ...fresh(), catalogVersion: 3,
    exercises: [{ ...a, name: GymHomeCatalogRows[0][0], notes: 'Minha anotação' }, { ...b, name: 'Minha ponte' }],
    workouts: [{ id: 'meu-treino', name: 'Ficha A', days: [0], restSeconds: 60,
      items: [{ exerciseId: a.id, sets: 3, reps: 12, weight: 0 }] }],
    history: [{ id: 'sessao', name: 'Ficha A', completedAt: date, exercises: [{
      name: GymHomeCatalogRows[0][0], muscleGroup: a.muscleGroup, equipment: a.equipment,
      type: 'reps', sets: 3, setsDone: 2, reps: 12, weight: 0 }] }] }
  const result = P.deserialize(backup(2, profile))
  assert.equal(result.catalogVersion, 4)
  assert.deepEqual(result.exercises.map(ex => [ex.id, ex.name]), [[a.id, a.name], [b.id, 'Minha ponte']])
  assert.equal(result.exercises[0].notes, 'Minha anotação')
  assert.deepEqual(result.workouts, profile.workouts)
  assert.deepEqual(result.history, profile.history)
  assert.deepEqual(P.deserialize(P.serialize(result)), result)
})
