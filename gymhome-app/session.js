(() => {
  'use strict'

  const P = globalThis.GymHomeProfile
  const key = 'gymhome.session.v1'
  const copy = value => JSON.parse(JSON.stringify(value))
  const rest = (seconds, now) => ({ kind: 'rest', until: now + seconds * 1000, remaining: 0 })
  const remaining = (timer, now) => Math.max(0, timer.until === null ? timer.remaining : timer.until - now)
  const clock = ms => {
    const seconds = Math.ceil(ms / 1000)
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  }

  function readSession(raw) {
    const value = JSON.parse(raw)
    const invalid = () => { throw new Error('Os dados da sessão em andamento são inválidos.') }
    if (!value || !P.isId(value.id) || !P.isId(value.workoutId) || typeof value.name !== 'string' ||
      !value.name.trim() || value.name.length > 70 || !P.integer(value.restSeconds, 5, 3600) ||
      !Array.isArray(value.rows) || !P.integer(value.rows.length, 1, 40)) invalid()
    const rows = value.rows.map(row => {
      const meta = P.metadata(row)
      const dose = P.prescription(row, meta.type)
      if (!Array.isArray(row.done) || row.done.length !== dose.sets || !row.done.every(flag => typeof flag === 'boolean')) invalid()
      return { ...meta, ...dose, done: [...row.done] }
    })
    const t = value.timer
    if (t !== null) {
      if (!t || !['set', 'rest'].includes(t.kind) || !(t.until === null || Number.isSafeInteger(t.until) && t.until >= 0) ||
        !P.integer(t.remaining, 0, 3600000)) invalid()
      if (t.kind === 'set' && (!P.integer(t.row, 0, rows.length - 1) || rows[t.row].type !== 'time' ||
        !P.integer(t.set, 0, rows[t.row].sets - 1) || rows[t.row].done[t.set])) invalid()
    }
    return { id: value.id, workoutId: value.workoutId, name: value.name, restSeconds: value.restSeconds, rows, timer: t }
  }

  function beginSession(profile, workout) {
    return { id: P.newId(), workoutId: workout.id, name: workout.name, restSeconds: workout.restSeconds, timer: null,
      rows: P.snapshot(profile, workout).map(row => ({ ...row, done: Array(row.sets).fill(false) })) }
  }

  // Anchor the rest to the actual deadline, even if the browser wakes up minutes later.
  function advance(value, now) {
    const timer = value.timer
    if (!timer || timer.until === null || timer.until > now) return ''
    value.timer = null
    if (timer.kind === 'rest') return 'Descanso concluído.'
    value.rows[timer.row].done[timer.set] = true
    const next = rest(value.restSeconds, timer.until)
    if (next.until > now) value.timer = next
    return value.timer ? 'Série concluída. Descanso iniciado.' : 'Série e descanso concluídos.'
  }

  function completed(value) {
    return value.rows.map(({ done, ...row }) => ({ ...row, setsDone: done.filter(Boolean).length }))
      .filter(row => row.setsDone > 0)
  }

  function createSessionUI(ui) {
    let active = null
    let last = null
    let audio
    let wake
    let requestingWake = false
    let storageBroken = false
    const { button, escape, notify } = ui

    function reload() {
      try {
        const raw = localStorage.getItem(key)
        last = raw
        active = raw ? readSession(raw) : null
        last = raw
        storageBroken = false
      } catch {
        active = null
        storageBroken = true
        notify('Não foi possível ler a sessão salva. Verifique o armazenamento do navegador.')
      }
    }
    reload()

    function persist(next) {
      try {
        if (storageBroken || localStorage.getItem(key) !== last) {
          reload()
          notify('A sessão mudou em outra janela. Confira o progresso antes de continuar.')
          ui.sync()
          return false
        }
        const raw = next ? JSON.stringify(next) : null
        if (next) localStorage.setItem(key, raw)
        else localStorage.removeItem(key)
        active = next
        last = raw
        return true
      } catch {
        notify('Não foi possível salvar a sessão. Verifique o espaço no aparelho.')
        return false
      }
    }

    function unlockAudio() {
      try {
        const Audio = window.AudioContext || window.webkitAudioContext
        if (Audio && !audio) audio = new Audio()
        if (audio?.state === 'suspended') audio.resume().catch(() => {})
      } catch { /* Alerta visual permanece disponível. */ }
    }

    function alertEnd(message) {
      notify(message)
      try {
        navigator.vibrate?.(150)
        if (audio?.state !== 'running') return
        const tone = audio.createOscillator()
        const gain = audio.createGain()
        tone.connect(gain)
        gain.connect(audio.destination)
        gain.gain.setValueAtTime(0.08, audio.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.22)
        tone.frequency.value = 740
        tone.start()
        tone.stop(audio.currentTime + 0.23)
      } catch { /* Alguns navegadores limitam áudio e vibração. */ }
    }

    async function updateWake() {
      const wanted = () => !!active && ui.inSession() && document.visibilityState === 'visible'
      if (!wanted()) {
        if (wake) {
          const old = wake
          wake = null
          await old.release().catch(() => {})
        }
        return
      }
      if (wake || requestingWake || !navigator.wakeLock) return
      requestingWake = true
      try {
        const lock = await navigator.wakeLock.request('screen')
        if (!wanted()) { await lock.release(); return }
        wake = lock
        lock.addEventListener('release', () => { if (wake === lock) wake = null })
      } catch { /* Recurso opcional do dispositivo. */ }
      finally { requestingWake = false }
    }

    function refresh() {
      if (!ui.inSession() || !active) return
      const focused = document.activeElement?.closest('[data-action]')
      const selector = focused && ['action', 'row', 'set'].filter(k => focused.dataset[k] !== undefined)
        .map(k => '[data-' + k + '="' + focused.dataset[k] + '"]').join('')
      ui.render()
      if (selector) {
        const next = document.querySelector(selector)
        if (next && !next.disabled) next.focus({ preventScroll: true })
        else document.querySelector('#main').focus({ preventScroll: true })
      }
    }

    function tick() {
      if (!active || !ui.inSession()) return
      const timer = active.timer
      const now = Date.now()
      if (timer && timer.until !== null && timer.until <= now) {
        const next = copy(active)
        const message = advance(next, now)
        if (persist(next)) { refresh(); alertEnd(message) }
      } else {
        const display = document.querySelector('[data-countdown]')
        if (display && timer) display.textContent = clock(remaining(timer, now))
      }
    }

    function modify(change) {
      if (!active) return
      unlockAudio()
      const now = Date.now()
      const next = copy(active)
      const message = advance(next, now)
      if (!message) change(next, now)
      if (persist(next)) {
        refresh()
        if (message) alertEnd(message)
      }
    }

    function start(workout) {
      unlockAudio()
      if (active) return active.workoutId === workout.id
      if (storageBroken) {
        if (!window.confirm('A sessão salva está ilegível. Substituí-la por uma nova sessão?')) return false
        storageBroken = false
      }
      return persist(beginSession(ui.profile(), workout))
    }

    function setAction(target) {
      modify((next, now) => {
        const r = Number(target.dataset.row)
        const s = Number(target.dataset.set)
        const row = next.rows[r]
        const action = target.dataset.action
        if (action === 'mark-set') {
          row.done[s] = !row.done[s]
          next.timer = row.done[s] ? rest(next.restSeconds, now) : null
        } else if (action === 'start-set' || action === 'reset-set') {
          next.timer = { kind: 'set', row: r, set: s, until: now + row.durationSeconds * 1000, remaining: 0 }
        }
      })
    }

    function pause() {
      modify((next, now) => {
        const t = next.timer
        if (!t) return
        if (t.until === null) { t.until = now + t.remaining; t.remaining = 0 }
        else { t.remaining = remaining(t, now); t.until = null }
      })
    }

    function adjust(seconds) {
      modify((next, now) => {
        const t = next.timer
        if (t?.kind !== 'rest') return
        const ms = Math.min(3600000, Math.max(0, remaining(t, now) + seconds * 1000))
        if (!ms) { next.timer = null; alertEnd('Descanso concluído.'); return }
        if (t.until === null) t.remaining = ms
        else t.until = now + ms
      })
    }

    function drawSet(row, r, s) {
      const t = active.timer
      const selected = t?.kind === 'set' && t.row === r && t.set === s
      const attrs = 'data-row="' + r + '" data-set="' + s + '"'
      const label = 'Série ' + (s + 1)
      if (row.type === 'reps') return button(label + (row.done[s] ? ' concluída' : ''), 'mark-set', row.done[s] ? 'check' : '',
        'button secondary', attrs + ' aria-pressed="' + row.done[s] + '"' + (t?.kind === 'set' ? ' disabled' : ''))
      if (row.done[s]) return '<span class="done">' + ui.icon('check') + label + ' concluída</span>'
      if (!selected) return button('Iniciar série ' + (s + 1), 'start-set', 'play', 'button secondary',
        attrs + (t?.kind === 'set' ? ' disabled' : ''))
      return '<div class="active-set"><strong>' + label + ' · <span data-countdown>' + clock(remaining(t, Date.now())) + '</span></strong>' +
        button(t.until === null ? 'Continuar série' : 'Pausar série', 'pause-timer', '', 'button secondary', attrs) +
        button('Reiniciar série', 'reset-set', '', 'button secondary', attrs) + '</div>'
    }

    function restPanel() {
      const t = active.timer
      if (t?.kind !== 'rest') return '<section class="card setting rest"><h2>Descanso</h2><p>' + active.restSeconds + ' s entre séries</p></section>'
      return '<section class="card setting rest"><h2>Descanso' + (t.until === null ? ' pausado' : '') +
        '</h2><strong class="clock" data-countdown>' + clock(remaining(t, Date.now())) + '</strong><div class="tools">' +
        button('−15 s', 'less-rest') + button('+15 s', 'more-rest') + button(t.until === null ? 'Continuar' : 'Pausar', 'pause-timer') +
        button('Pular descanso', 'skip-rest') + '</div></section>'
    }

    function screen() {
      const count = active.rows.filter(row => row.done.every(Boolean)).length
      const progress = count + ' de ' + active.rows.length + ' exercícios concluídos'
      return ui.heading('SESSÃO EM ANDAMENTO', escape(active.name), progress) +
        '<progress aria-label="Exercícios concluídos" value="' + count + '" max="' + active.rows.length + '"></progress>' +
        restPanel() + '<div class="session-cards">' + active.rows.map((row, i) =>
          '<section class="card setting"><h2>' + escape(row.name) + '</h2><p class="muted">' +
          escape([row.muscleGroup || 'Sem grupo', row.equipment || 'Sem equipamento cadastrado'].join(' · ')) +
          '</p><p>' + ui.format(row) + '</p><div class="tools">' + row.done.map((_, s) => drawSet(row, i, s)).join('') +
          '</div></section>').join('') + '</div><div class="tools">' +
        button('Concluir treino', 'finish-session', 'check', 'button primary', completed(active).length ? '' : 'disabled') +
        button('Cancelar treino', 'cancel-session', '', 'button danger') + '</div>'
    }

    function finish() {
      tick()
      if (!active) return
      const rows = completed(active)
      if (!rows.length) return
      // The session ID also identifies its history record if cleanup must be retried.
      if (!ui.profile().history.some(item => item.id === active.id)) {
        const record = { id: active.id, name: active.name, completedAt: new Date().toISOString(), exercises: rows }
        if (!ui.save({ ...ui.profile(), history: [record, ...ui.profile().history] })) return
      }
      if (persist(null)) { ui.home(); notify('Treino registrado no histórico.') }
    }

    window.addEventListener('storage', event => {
      if (event.key !== key && event.key !== null) return
      reload()
      ui.sync()
    })
    const warnClose = event => {
      if (active && ui.inSession()) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('beforeunload', warnClose)
    document.addEventListener('visibilitychange', () => { tick(); updateWake() })
    window.addEventListener('pageshow', tick)
    setInterval(tick, 400)

    return { start, screen, updateWake, tick, current: () => active, discard: () => persist(null),
      actions: { 'mark-set': setAction, 'start-set': setAction, 'reset-set': setAction, 'pause-timer': pause,
        'more-rest': () => adjust(15), 'less-rest': () => adjust(-15),
        'skip-rest': () => modify(next => { next.timer = null }), 'finish-session': finish,
        'cancel-session': () => ui.navigate('treinos') } }
  }
  globalThis.GymHomeSession = { beginSession, readSession, advance, completed, remaining, createSessionUI }
})()
