(() => {
  'use strict'

  const { createProfile, days, snapshot, serialize, deserialize, localDate } = globalThis.GymHomeProfile
  const storageKey = 'gymhome.profile.v2'
  const legacyKey = 'gymhome.profile.v1'
  const main = document.querySelector('#main')
  const dialog = document.querySelector('#dialog')
  const fileInput = document.querySelector('#backup-file')
  const notice = document.querySelector('#notice')
  const routes = ['treinos', 'exercicios', 'historico', 'perfil', 'ajuda']
  const weekday = date => (date.getDay() + 6) % 7
  const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
  let profile
  let route = 'treinos'
  let currentDay = weekday(new Date())
  let dialogBack
  let dialogOpener
  let deferredInstall
  let noticeTimer
  let storageIssue = false

  const icons = {
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1.5-2 3m0 3h.01"/>',
    dumbbell: '<path d="M6 5h3v14H6zM15 5h3v14h-3zM3 8h3v8H3zM18 8h3v8h-3zM9 12h6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10zM9 12l2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="m8 5 12 7-12 7z"/>',
    pencil: '<path d="m4 16-1 5 5-1L21 7l-4-4L4 16zM14 6l4 4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    list: '<path d="m3 7 1 1 2-2m-3 6 1 1 2-2m-3 6 1 1 2-2M10 7h10m-10 5h10m-10 5h10"/>'
  }

  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>'
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char])
  }



  function notify(message) {
    if (dialog.open) dialog.append(notice)
    notice.textContent = message
    notice.classList.add('visible')
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => notice.classList.remove('visible'), 4500)
  }

  let lastSaved = null
  let legacySaved = null
  let recoveryOnly = false

  function loadLocal() {
    lastSaved = localStorage.getItem(storageKey)
    legacySaved = lastSaved === null ? localStorage.getItem(legacyKey) : null
    const raw = lastSaved ?? legacySaved
    profile = raw === null ? createProfile() : deserialize(raw)
    storageIssue = false
    recoveryOnly = false
    if (raw !== null && (legacySaved !== null || JSON.parse(raw.trimStart()).profile.catalogVersion !== profile.catalogVersion)) save(profile)
  }

  function save(nextProfile, recovering = false) {
    try {
      if (recoveryOnly && !recovering) {
        notify('Importe um backup válido para recuperar o perfil.')
        return false
      }
      if (localStorage.getItem(storageKey) !== lastSaved ||
          (lastSaved === null && localStorage.getItem(legacyKey) !== legacySaved)) {
        notify('O perfil mudou em outra janela. Recarregue antes de salvar.')
        return false
      }
      const data = serialize(nextProfile)
      localStorage.setItem(storageKey, data)
      lastSaved = data
      legacySaved = null
      profile = nextProfile
      storageIssue = false
      recoveryOnly = false
      return true
    } catch (error) {
      storageIssue = true
      notify(error.name === 'Error' ? error.message : 'Não foi possível gravar os dados neste aparelho.')
      return false
    }
  }

  try { loadLocal() }
  catch { profile ??= createProfile(); recoveryOnly = true; storageIssue = true }

  function button(text, action, iconName, className = 'button secondary', attributes = '') {
    return '<button type="button" class="' + className + '" data-action="' + action + '" ' + attributes + '>' +
      (iconName ? icon(iconName) : '') + '<span>' + text + '</span></button>'
  }

  function heading(kicker, title, subtitle, action = '') {
    return '<section class="hero"><div><p class="kicker">' + kicker + '</p><h1>' + title +
      '</h1><p class="muted hero-subtitle">' + subtitle + '</p></div>' + action + '</section>'
  }

  function labelCount(count, singular, plural) {
    return count + ' ' + (count === 1 ? singular : plural)
  }

  function format(row) {
    const sets = row.setsDone ?? row.sets
    return sets + ' × ' + (row.type === 'time' ? row.durationSeconds + ' s' : row.reps) +
      (row.weight ? ' · ' + number.format(row.weight) + ' kg' : '')
  }

  function exerciseRows(exercises) {
    return '<ul class="exercise-list">' + exercises.map(row =>
      '<li><div><strong>' + escape(row.name) + '</strong><small>' +
      escape([row.muscleGroup, row.equipment].filter(Boolean).join(' · ')) +
      '</small></div><span>' + format(row) + '</span></li>').join('') + '</ul>'
  }

  function empty(iconName, title, description, action = '') {
    return '<div class="empty"><span class="empty-icon">' + icon(iconName) + '</span><strong>' +
      title + '</strong><p>' + description + '</p>' + action + '</div>'
  }

  function workoutCard(item) {
    const itemId = 'data-id="' + item.id + '"'
    const weekdayList = item.days.map(day => days[day]).join(' · ') || 'Sem dia fixo'
    return '<article class="card workout-card"><div class="card-top"><span class="card-icon">' + icon('dumbbell') +
      '</span><button class="icon-button" type="button" aria-label="Editar ' + escape(item.name) +
      '" data-action="edit" ' + itemId + '>' + icon('pencil') + '</button></div><h3>' + escape(item.name) +
      '</h3><p class="muted card-description">' + weekdayList + ' · ' +
      labelCount(item.items.length, 'exercício', 'exercícios') + '</p>' +
      exerciseRows(snapshot(profile, item)) + '<div class="card-actions">' +
      button(session.current()?.workoutId === item.id ? 'Retomar treino' : 'Iniciar treino', 'start', 'play', 'button primary', itemId) + '</div></article>'
  }

  function trainingScreen() {
    const today = new Date()
    const todayKey = localDate(today)
    const completedToday = profile.history.filter(item => localDate(new Date(item.completedAt)) === todayKey).length
    const selected = profile.workouts.filter(item => item.days.includes(currentDay) || !item.days.length)
    const onDemand = profile.workouts.filter(item => !selected.includes(item))
    const todayIndex = weekday(today)
    const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - todayIndex)
    const week = days.map((day, index) => {
      const date = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + index)
      const hasWorkout = profile.workouts.some(item => item.days.includes(index))
      return '<button class="day" type="button" data-action="day" data-day="' + index +
        '" aria-pressed="' + (index === currentDay) + '"' + (index === todayIndex ? ' aria-current="date"' : '') +
        '><span>' + day + '</span><strong>' + date.getDate() + '</strong>' +
        '<span class="day-dot' + (hasWorkout ? ' marked' : '') + '" aria-hidden="true"></span></button>'
    }).join('')
    const stats = [
      ['dumbbell', profile.workouts.length, 'Treinos na ficha'],
      ['check', completedToday, 'Concluídos hoje'],
      ['calendar', profile.history.length, 'Sessões no histórico']
    ].map(([name, count, label]) => '<div class="stat card"><span class="stat-icon">' + icon(name) +
      '</span><div><strong>' + count + '</strong><div class="muted">' + label + '</div></div></div>').join('')
    const newButton = button('Novo treino', 'new', 'plus', 'button primary')
    return heading('FICHA DE TREINO', 'Meus treinos', 'Organize sua semana e registre suas sessões.', newButton) +
      '<div class="stats">' + stats + '</div><section class="week-section"><h2>Esta semana</h2>' +
      '<div class="week">' + week + '</div></section><section><div class="section-heading"><h2>' +
      (currentDay === todayIndex ? 'Treinos de hoje' : 'Treinos de ' + days[currentDay].toLowerCase()) +
      '</h2><span class="muted">' + labelCount(selected.length, 'treino', 'treinos') + '</span></div>' +
      (selected.length ? '<div class="cards">' + selected.map(workoutCard).join('') + '</div>' :
        empty('dumbbell', profile.workouts.length ? 'Sem treino para este dia' : 'Sua ficha começa aqui',
          profile.workouts.length ? 'Escolha outro dia ou inicie um treino da sua ficha.' :
            'Adicione um treino e escolha os dias da semana em que quer praticar.',
          profile.workouts.length ? '' : button('Criar primeiro treino', 'new', 'plus'))) + '</section>' +
      (onDemand.length ? '<section class="more"><div class="section-heading"><h2>Outros treinos da ficha</h2></div>' +
        '<div class="cards">' + onDemand.map(workoutCard).join('') + '</div></section>' : '')
  }

  function historyScreen() {
    const items = [...profile.history].sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' })
    return heading('SESSÕES CONCLUÍDAS', 'Histórico', 'Consulte as sessões de treino que você registrou.') +
      (items.length ? '<div class="history">' + items.map(item => '<details class="card"><summary><span class="card-icon">' +
        icon('check') + '</span><span><strong>' + escape(item.name) + '</strong><span class="muted">' +
        date.format(new Date(item.completedAt)) + ' · ' + labelCount(item.exercises.length, 'exercício', 'exercícios') +
        '</span></span></summary><div class="history-details">' + exerciseRows(item.exercises) +
        button('Excluir registro', 'delete-session', '', 'button danger', 'data-id="' + item.id + '"') +
        '</div></details>').join('') + '</div>' : empty('clock', 'Nenhum treino registrado',
          'Ao concluir uma sessão, ela aparece aqui.', button('Ver treinos', 'go-workouts', 'dumbbell')))
  }

  function profileScreen() {
    const canInstall = !matchMedia('(display-mode: standalone)').matches && !navigator.standalone && location.protocol !== 'file:'
    return heading('CONFIGURAÇÕES', 'Meu perfil', 'Seus dados ficam no aparelho. Use um backup para levá-los a outro dispositivo.') +
      '<div class="settings"><section class="card setting"><span class="card-icon">' + icon('user') +
      '</span><h2>Dados pessoais</h2><form id="profile-form"><label>Nome ou apelido<input name="name" maxlength="60" placeholder="Como quer ser chamado?" value="' +
      escape(profile.name) + '"></label><button class="button primary" type="submit">Salvar perfil</button></form></section>' +
      '<section class="card setting"><span class="card-icon">' + icon('shield') +
      '</span><h2>Backup do perfil</h2><p class="muted">O arquivo JSON inclui seu nome, biblioteca, fichas e histórico.</p><div class="backup-actions">' +
      button('Exportar arquivo', 'export', 'download') + button('Importar arquivo', 'import', 'upload') + '</div></section>' +
      '<section class="card setting">' + icon('list') + '<h2>Guia do GymHome</h2>' +
      button('Abrir tutorial', 'help', 'list') + '</section>' +
      (location.protocol !== 'file:' ? '<section class="card setting"><span class="card-icon">' + icon('download') +
        '</span><h2>Uso offline</h2><p class="muted" id="offline-status">Verificando disponibilidade offline…</p>' +
        (canInstall ? button('Instalar aplicativo', 'install', 'download') : '') + '</section>' : '') + '</div>'
  }

  function render() {
    const screens = { treinos: trainingScreen, exercicios: library.screen, historico: historyScreen, perfil: profileScreen,
      ajuda: () => GymHomeHelp(ui), sessao: session.screen }
    const warning = storageIssue ? '<p class="warning">Houve um problema com o armazenamento local. Confira o espaço disponível ou recupere o perfil importando um backup.</p>' : ''
    main.innerHTML = warning + screens[route.startsWith('treino/') ? 'sessao' : route]()
    library.refresh(main.querySelector('.exercise-browser'))
    document.querySelectorAll('nav [data-route]').forEach(link => {
      if (link.dataset.route === route || (inSession() && link.dataset.route === 'treinos')) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
    const avatar = document.querySelector('.avatar')
    avatar.innerHTML = profile.name ? escape(Array.from(profile.name)[0].toLocaleUpperCase('pt-BR')) : icon('user')
    updateOfflineStatus()
  }

  const inSession = () => route.startsWith('treino/')
  const sessionPath = () => 'treino/' + session.current().workoutId

  function replaceHash(next) {
    // Only the fragment changes, including in the portable file:// document.
    history.replaceState(null, '', '#/' + next)
  }

  function showRoute(next) {
    if (dialog.open) closeDialog()
    route = next
    render()
    window.scrollTo(0, 0)
    main.focus({ preventScroll: true })
    session.updateWake()
  }

  function navigate(next) {
    if (next !== route || location.hash !== '#/' + next) location.hash = '/' + next
  }

  function syncSession() {
    if (!inSession()) {
      if (!dialog.open && route === 'treinos') render()
      return
    }
    const next = session.current() ? sessionPath() : 'treinos'
    replaceHash(next)
    showRoute(next)
  }

  function resolveRoute(initial = false) {
    const previous = route
    const requested = location.hash.replace(/^#\/?/, '')
    const active = session.current()
    let next = requested || (initial && active ? sessionPath() : profile.onboardingSeen ? 'treinos' : 'ajuda')
    if (!routes.includes(next) && !/^treino\/[a-z0-9-]{1,60}$/.test(next)) next = 'treinos'
    if (!initial && inSession() && active && next !== sessionPath()) {
      if (!window.confirm('Sair e descartar a sessão em andamento? Para guardar as séries feitas, escolha Concluir treino.') || !session.discard()) {
        // Restore the session as a new entry so another Back can leave it.
        if (location.hash !== '#/' + previous) location.hash = '/' + previous
        return
      }
    }
    if (next.startsWith('treino/')) {
      const id = next.slice(7)
      const w = profile.workouts.find(item => item.id === id)
      if (session.current() && session.current().workoutId !== id) {
        next = sessionPath()
        notify('Retome ou cancele a sessão em andamento antes de iniciar outra.')
      } else if (!session.current() && (!w || !session.start(w))) next = 'treinos'
      if (requested !== next) replaceHash(next)
    } else if (requested && requested !== next) replaceHash(next)
    showRoute(next)
    if (next === 'ajuda' && !profile.onboardingSeen && !recoveryOnly) save({ ...profile, onboardingSeen: true })
    session.tick()
  }

  function closeDialog() {
    dialogBack = null
    dialog.close()
    if (!dialogOpener?.isConnected) main.focus({ preventScroll: true })
  }

  function backDialog() {
    if (dialogBack) dialogBack()
    else closeDialog()
  }

  function openDialog(title, body, back = null) {
    if (notice.parentElement === dialog) document.body.append(notice)
    if (!dialog.open) dialogOpener = document.activeElement
    dialogBack = back
    dialog.innerHTML = '<header class="dialog-header"><h2 id="dialog-title" tabindex="-1">' + escape(title) +
      '</h2><button type="button" class="icon-button" aria-label="Fechar" data-action="close">' + icon('close') + '</button></header>' + body
    if (!dialog.open) dialog.showModal()
    dialog.querySelector('#dialog-title').focus()
  }

  function confirmDialog(title, description, confirmLabel, callback, destructive = false, back = null) {
    openDialog(title, '<p class="muted">' + escape(description) + '</p><div class="dialog-actions">' +
      button('Cancelar', 'close', '') + '<button class="button ' + (destructive ? 'danger' : 'primary') +
      '" id="confirm-action" type="button">' + escape(confirmLabel) + '</button></div>', back)
    dialog.querySelector('#confirm-action').addEventListener('click', () => {
      if (callback() !== false) closeDialog()
    })
  }

  function exportBackup() {
    if (location.protocol === 'file:' && window.GymHomeAndroid?.exportProfile) {
      window.GymHomeAndroid.exportProfile(serialize(profile), localDate())
      return
    }
    const backup = new Blob([serialize(profile)], { type: 'application/json' })
    const url = URL.createObjectURL(backup)
    const link = document.createElement('a')
    link.href = url
    link.download = 'GymHome-perfil-' + localDate() + '.json'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    notify('Arquivo de backup gerado.')
  }

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0]
    fileInput.value = ''
    if (!file) return
    try {
      const next = deserialize(await file.text())
      confirmDialog('Importar perfil?', 'O arquivo contém ' + labelCount(next.exercises.length, 'exercício', 'exercícios') + ', ' + labelCount(next.workouts.length, 'treino', 'treinos') +
        ' e ' + labelCount(next.history.length, 'sessão', 'sessões') + '. Ele substituirá o perfil salvo neste aparelho.',
      'Substituir perfil', () => {
        if (!save(next, true)) return false
        render()
        notify('Perfil importado.')
      })
    } catch (error) {
      notify(error instanceof SyntaxError ? 'O arquivo selecionado não é um JSON válido.' : error.message)
    }
  })

  document.addEventListener('submit', event => {
    const form = event.target
    event.preventDefault()
    try {
      if (form.id === 'workout-form') library.saveWorkout()
      if (form.id === 'exercise-form') library.saveExercise(form)
      if (form.id === 'profile-form' && save({ ...profile, name: form.elements.name.value.trim() })) {
        render()
        main.querySelector('[type="submit"]').focus()
        notify('Perfil salvo.')
      }
    } catch (error) {
      const message = form.querySelector('.form-error')
      if (message) message.textContent = error.message
      else notify(error.message)
    }
  })

  document.addEventListener('input', event => {
    if (event.target.matches('input[data-filter]')) library.filterChange(event.target)
  })
  document.addEventListener('change', event => {
    if (event.target.matches('select[data-filter], [data-pick], #xlsx-file')) library.filterChange(event.target)
  })
  dialog.addEventListener('cancel', event => { event.preventDefault(); backDialog() })
  dialog.addEventListener('close', () => {
    document.body.append(notice)
    if (!dialog.open && !dialogOpener?.isConnected && document.activeElement === document.body) main.focus()
  })
  document.querySelector('.skip').addEventListener('click', event => { event.preventDefault(); main.focus() })

  function updateOfflineStatus() {
    const status = document.querySelector('#offline-status')
    if (!status) return
    if (navigator.serviceWorker?.controller) status.textContent = 'Pronto para abrir sem internet.'
    else if (!window.isSecureContext || !('serviceWorker' in navigator)) {
      status.textContent = 'Abra o GymHome por HTTPS para instalar e usar offline neste aparelho.'
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    deferredInstall = event
  })
  window.addEventListener('appinstalled', () => {
    deferredInstall = undefined
    if (route === 'perfil') render()
  })

  async function install() {
    if (deferredInstall) {
      const prompt = deferredInstall
      deferredInstall = undefined
      try {
        await prompt.prompt()
        return
      } catch {
        // The browser menu is still available if its prompt expired.
      }
    }
    openDialog('Instalar GymHome', '<p class="muted">No Android, abra o menu do Chrome e escolha <strong>Instalar app</strong>. No iPhone, use o Safari, toque em <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>. No Windows, use a opção de instalação do Edge ou Chrome.</p><div class="dialog-actions">' +
      button('Fechar', 'close', '') + '</div>')
  }

  const ui = { profile: () => profile, day: () => currentDay, save, render, escape, icon, button, heading, notify,
    openDialog, confirmDialog, closeDialog, format, inSession, navigate, sync: syncSession,
    home: () => { replaceHash('treinos'); showRoute('treinos') } }
  const library = GymHomeLibrary(ui)
  const session = GymHomeSession.createSessionUI(ui)
  const actions = {
    ...library.actions, ...session.actions,
    new: () => library.begin(),
    edit: (_, item) => item && library.begin(item),
    start: (_, item) => {
      if (!item) return
      if (!session.current() && !session.start(item)) return
      if (session.current().workoutId !== item.id) notify('Retome ou cancele a sessão anterior antes de começar outra.')
      navigate(sessionPath())
    },
    close: backDialog,
    'go-workouts': () => navigate('treinos'),
    help: () => navigate('ajuda'),

    day: target => {
      currentDay = Number(target.dataset.day)
      render()
      document.querySelector('.day[data-day="' + currentDay + '"]').focus({ preventScroll: true })
    },


    'delete-workout': (_, item) => item && confirmDialog('Excluir treino?', 'O treino será removido da ficha. As sessões registradas continuam no histórico.', 'Excluir treino', () => {
      if (!save({ ...profile, workouts: profile.workouts.filter(value => value.id !== item.id) })) return false
      render()
      notify('Treino excluído.')
    }, true),
    'delete-session': target => confirmDialog('Excluir registro?', 'Esta sessão será removida do seu histórico.', 'Excluir registro', () => {
      if (!save({ ...profile, history: profile.history.filter(value => value.id !== target.dataset.id) })) return false
      render()
      notify('Registro excluído.')
    }, true),
    export: exportBackup,
    import: () => fileInput.click(),
    install
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    if (routes.includes(button.dataset.route)) navigate(button.dataset.route)
    const action = actions[button.dataset.action]
    if (typeof action === 'function') action(button, profile.workouts.find(item => item.id === button.dataset.id))
  })

  function updateDate() {
    const text = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
    document.querySelector('#today').textContent = text
  }

  window.addEventListener('hashchange', () => resolveRoute())
  window.addEventListener('storage', event => {
    if (![storageKey, legacyKey, null].includes(event.key)) return
    if (dialog.open || main.contains(document.activeElement) && document.activeElement.matches('input, textarea, select')) {
      notify('O perfil mudou em outra janela. Recarregue antes de salvar.')
      return
    }
    try { loadLocal(); render() }
    catch { recoveryOnly = true; storageIssue = true; notify('O perfil atualizado não pôde ser carregado.') }
  })

  document.querySelectorAll('[data-icon]').forEach(element => element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon)))
  updateDate()
  resolveRoute(true)
  if (location.protocol !== 'file:' && window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', updateOfflineStatus)
    navigator.serviceWorker.register('./sw.js').catch(() => {
      const status = document.querySelector('#offline-status')
      if (status) status.textContent = 'O modo offline ainda não está pronto. Recarregue a página.'
    })
  }
})()
