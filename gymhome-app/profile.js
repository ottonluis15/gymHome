(() => {
  'use strict'

  const { initialExercises, newExercises, normalize, groups, equipment } = globalThis.GymHomeSeed
  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
  const isId = value => typeof value === 'string' && /^[a-z0-9-]{1,60}$/.test(value)
  const newId = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max

  function requireValue(condition, message) {
    if (!condition) throw new Error(message)
  }

  function record(value) {
    requireValue(value && typeof value === 'object' && !Array.isArray(value), 'Registro inválido.')
    return value
  }

  function text(value, max, empty = false) {
    requireValue(typeof value === 'string' && value.length <= max && (empty || value.trim()), 'Texto vazio ou longo demais.')
    return value.trim()
  }

  function id(value) {
    requireValue(isId(value), 'Identificador inválido.')
    return value
  }

  function list(value, min, max, map) {
    requireValue(Array.isArray(value) && value.length >= min && value.length <= max, 'Quantidade de itens inválida.')
    return value.map(map)
  }

  function unique(items) {
    requireValue(new Set(items.map(item => item.id)).size === items.length, 'O arquivo contém identificadores duplicados.')
    return items
  }

  function metadata(value) {
    record(value)
    requireValue(['reps', 'time'].includes(value.type), 'Tipo de exercício inválido.')
    return { name: text(value.name, 160), muscleGroup: text(value.muscleGroup, 60, true),
      equipment: text(value.equipment, 60, true), type: value.type }
  }

  function exercise(value) {
    const extra = {}
    for (const key of ['difficulty', 'bodyRegion']) {
      if (value[key] !== undefined) extra[key] = text(value[key], 80, true)
    }
    for (const key of ['demo', 'explanation']) {
      if (value[key] === undefined) continue
      requireValue(typeof value[key] === 'string' && (!value[key] || /^[A-Za-z0-9_-]{11}$/.test(value[key])), 'Referência de vídeo inválida.')
      extra[key] = value[key]
    }
    return { ...metadata(value), ...extra, id: id(value.id), notes: text(value.notes === undefined ? '' : value.notes, 800, true) }
  }

  function prescription(value, type) {
    record(value)
    const { sets, reps, durationSeconds } = value
    const weight = value.weight === undefined ? 0 : value.weight
    requireValue(integer(sets, 1, 30), 'Informe entre 1 e 30 séries.')
    requireValue(Number.isFinite(weight) && weight >= 0 && weight <= 9999, 'A carga deve ficar entre 0 e 9999 kg.')
    if (type === 'time') {
      requireValue(integer(durationSeconds, 5, 3600) && reps === undefined, 'A duração deve ficar entre 5 e 3600 segundos.')
      return { sets, durationSeconds, weight }
    }
    requireValue(integer(reps, 1, 999) && durationSeconds === undefined, 'Informe entre 1 e 999 repetições.')
    return { sets, reps, weight }
  }

  function workoutBase(value) {
    record(value)
    requireValue(Array.isArray(value.days) && value.days.every(day => integer(day, 0, 6)) &&
      new Set(value.days).size === value.days.length, 'Dias da semana inválidos.')
    return { id: id(value.id), name: text(value.name, 70), days: [...value.days].sort() }
  }

  function workout(value, byId) {
    const base = workoutBase(value)
    const restSeconds = value.restSeconds === undefined ? 60 : value.restSeconds
    requireValue(integer(restSeconds, 5, 3600), 'O descanso deve ficar entre 5 e 3600 segundos.')
    const items = list(value.items, 1, 40, item => {
      record(item)
      const ref = byId.get(item.exerciseId)
      requireValue(ref, 'O treino contém um exercício ausente da biblioteca.')
      return { exerciseId: ref.id, ...prescription(item, ref.type) }
    })
    return { ...base, restSeconds, items }
  }

  function historyBase(value) {
    record(value)
    const date = value.completedAt
    requireValue(typeof date === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(date) &&
      Number.isFinite(Date.parse(date)) && new Date(date).toISOString() === date, 'Data da sessão inválida.')
    return { id: id(value.id), name: text(value.name, 70), completedAt: date }
  }

  function historyEntry(value) {
    return { ...historyBase(value), exercises: list(value.exercises, 1, 40, row => {
      const meta = metadata(row)
      requireValue(integer(row.setsDone, 1, row.sets), 'Quantidade de séries concluídas inválida.')
      return { ...meta, ...prescription(row, meta.type), setsDone: row.setsDone }
    }) }
  }

  function createProfile() {
    return { catalogVersion: 4, name: '', exercises: GymHomeCatalog.merge(initialExercises(), GymHomeCatalogRows), workouts: [], history: [], onboardingSeen: false }
  }

  function validate(value) {
    record(value)
    let exercises = unique(list(value.exercises, 0, 10000, exercise))
    const revision = value.catalogVersion === undefined ? 1 : value.catalogVersion
    requireValue(integer(revision, 1, 4), 'Versão do catálogo inválida.')
    if (revision === 1) {
      const names = new Set(exercises.map(ex => normalize(ex.name)))
      const ids = new Set(exercises.map(ex => ex.id))
      for (const ex of newExercises()) {
        if (exercises.length >= 10000) break
        if (!names.has(normalize(ex.name)) && !ids.has(ex.id)) exercises.push(ex)
      }
    }
    if (revision < 3) exercises = GymHomeCatalog.merge(exercises, GymHomeCatalogRows)
    if (revision === 3) exercises = GymHomeCatalog.translateExisting(exercises, GymHomeCatalogRows)
    requireValue(exercises.length <= 10000, 'A biblioteca excede o limite de 10 mil exercícios.')
    const lookup = new Map(exercises.map(item => [item.id, item]))
    requireValue(typeof value.onboardingSeen === 'boolean', 'Preferência do tutorial inválida.')
    return { catalogVersion: 4, name: text(value.name, 60, true), exercises,
      workouts: unique(list(value.workouts, 0, 10000, item => workout(item, lookup))),
      history: unique(list(value.history, 0, 100000, historyEntry)), onboardingSeen: value.onboardingSeen }
  }

  function migrate(old) {
    record(old)
    const exercises = []
    const names = new Map()
    const ids = new Set()
    function legacyRows(rows) {
      return unique(list(rows, 1, 40, row => {
        record(row)
        const name = text(row.name, 70)
        const originalId = id(row.id)
        const key = normalize(name)
        requireValue(Number.isFinite(row.weight), 'Carga inválida no backup v1.')
        const dose = prescription(row, 'reps')
        let ref = names.get(key)
        if (!ref) {
          let refId = originalId
          while (ids.has(refId)) refId = newId()
          ref = { id: refId, name, muscleGroup: '', equipment: '', type: 'reps', notes: '' }
          names.set(key, ref)
          ids.add(refId)
          exercises.push(ref)
        }
        return { id: originalId, name, ref, dose }
      }))
    }
    const workouts = list(old.workouts, 0, 10000, value => ({ ...workoutBase(value), restSeconds: 60,
      items: legacyRows(value.exercises).map(({ ref, dose }) => ({ exerciseId: ref.id, ...dose })) }))
    const history = list(old.history, 0, 100000, value => ({ ...historyBase(value),
      exercises: legacyRows(value.exercises).map(({ name, ref, dose }) => ({
        ...metadata(ref), name, ...dose, setsDone: dose.sets
      })) }))
    for (const item of initialExercises()) {
      if (names.has(normalize(item.name))) continue
      while (ids.has(item.id)) item.id = newId()
      ids.add(item.id)
      exercises.push(item)
    }
    return validate({ catalogVersion: 2, name: old.name, exercises, workouts, history, onboardingSeen: false })
  }

  function serialize(profile) {
    return JSON.stringify({ app: 'GymHome', version: 2, profile: validate(profile) })
  }

  function deserialize(source) {
    const envelope = record(JSON.parse(source.replace(/^\uFEFF/, '')))
    requireValue(envelope.app === 'GymHome' && [1, 2].includes(envelope.version), 'Selecione um backup GymHome v1 ou v2.')
    return envelope.version === 1 ? migrate(envelope.profile) : validate(envelope.profile)
  }

  function removeExercise(profile, exerciseId) {
    const workouts = profile.workouts.map(value => ({ ...value, items: value.items.filter(item => item.exerciseId !== exerciseId) }))
    return { ...profile, workouts: workouts.filter(value => value.items.length),
      exercises: profile.exercises.filter(value => value.id !== exerciseId) }
  }

  function snapshot(profile, workout) {
    const lookup = new Map(profile.exercises.map(ex => [ex.id, ex]))
    return workout.items.map(item => {
      const meta = metadata(lookup.get(item.exerciseId))
      return { ...meta, ...prescription(item, meta.type) }
    })
  }

  function localDate(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
  }

  globalThis.GymHomeProfile = { createProfile, days, exercise, workout, serialize, deserialize, localDate, normalize,
    groups, equipment, newId, isId, integer, metadata, prescription, snapshot, removeExercise }
})()
