(() => {
  'use strict'

  const { createProfile, days, exercise, workout, serialize, deserialize, localDate } = globalThis.GymHomeProfile
  const storageKey = 'gymhome.profile.v1'
  const main = document.querySelector('#main')
  const dialog = document.querySelector('#dialog')
  const fileInput = document.querySelector('#backup-file')
  const notice = document.querySelector('#notice')
  const routes = ['treinos', 'historico', 'perfil']
  const weekday = date => (date.getDay() + 6) % 7
  const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })
  let profile = createProfile()
  let route = 'treinos'
  let currentDay = weekday(new Date())
  let activeWorkout
  let deferredInstall
  let noticeTimer
  let storageIssue = false

  const icons = {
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

  function id() {
    return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
  }

  function notify(message) {
    if (dialog.open) dialog.append(notice)
    notice.textContent = message
    notice.classList.add('visible')
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => notice.classList.remove('visible'), 4500)
  }

  let lastSaved
  try {
    lastSaved = localStorage.getItem(storageKey)
    if (lastSaved) profile = deserialize(lastSaved)
  } catch {
    storageIssue = true
  }

  function save(nextProfile) {
    try {
      if (localStorage.getItem(storageKey) !== lastSaved) {
        notify('O perfil mudou em outra janela. Recarregue esta página antes de salvar.')
        return false
      }
      const data = serialize(nextProfile)
      localStorage.setItem(storageKey, data)
      lastSaved = data
      profile = nextProfile
      storageIssue = false
      return true
    } catch {
      notify('Não foi possível salvar no aparelho. Verifique o espaço e o armazenamento do navegador.')
      return false
    }
  }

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

  function exerciseRows(exercises) {
    return '<ul class="exercise-list">' + exercises.map(item =>
      '<li><strong>' + escape(item.name) + '</strong><span>' + item.sets + ' × ' + item.reps +
      (item.weight ? ' · ' + number.format(item.weight) + ' kg' : '') + '</span></li>').join('') + '</ul>'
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
      labelCount(item.exercises.length, 'exercício', 'exercícios') + '</p>' +
      exerciseRows(item.exercises) + '<div class="card-actions">' +
      button('Iniciar treino', 'start', 'play', 'button primary', itemId) + '</div></article>'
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
      '</span><h2>Backup do perfil</h2><p class="muted">O arquivo JSON inclui seu nome, ficha de treino e histórico.</p><div class="backup-actions">' +
      button('Exportar arquivo', 'export', 'download') + button('Importar arquivo', 'import', 'upload') + '</div></section>' +
      (canInstall ? '<section class="card setting"><span class="card-icon">' + icon('download') +
        '</span><h2>Instalar GymHome</h2><p class="muted" id="offline-status">Verificando disponibilidade offline…</p>' +
        button('Instalar aplicativo', 'install', 'download') + '</section>' : '') + '</div>'
  }

  function render() {
    const screens = { treinos: trainingScreen, historico: historyScreen, perfil: profileScreen }
    const warning = storageIssue ? '<p class="warning">O perfil salvo não pôde ser carregado. Você pode recuperar os dados importando um backup.</p>' : ''
    main.innerHTML = warning + screens[route]()
    document.querySelectorAll('nav [data-route]').forEach(link => {
      if (link.dataset.route === route) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    })
    const avatar = document.querySelector('.avatar')
    avatar.innerHTML = profile.name ? escape(Array.from(profile.name)[0].toLocaleUpperCase('pt-BR')) : icon('user')
    updateOfflineStatus()
  }

  function navigate(next) {
    if (route === next) return
    route = next
    render()
    window.scrollTo(0, 0)
    main.focus({ preventScroll: true })
  }

  function openDialog(title, body) {
    dialog.innerHTML = '<header class="dialog-header"><h2 id="dialog-title">' + title +
      '</h2><button type="button" class="icon-button" aria-label="Fechar" data-action="close">' + icon('close') + '</button></header>' + body
    if (!dialog.open) dialog.showModal()
  }

  function confirmDialog(title, description, confirmLabel, callback, destructive = false) {
    openDialog(title, '<p class="muted">' + description + '</p><div class="dialog-actions">' +
      button('Cancelar', 'close', '') + '<button class="button ' + (destructive ? 'danger' : 'primary') +
      '" id="confirm-action" type="button">' + confirmLabel + '</button></div>')
    dialog.querySelector('#confirm-action').addEventListener('click', () => {
      if (callback() !== false) dialog.close()
    })
  }

  function exerciseEditor(item = { id: id(), name: '', sets: 3, reps: 12, weight: 0 }) {
    return '<fieldset class="editor-exercise" data-id="' + item.id + '"><legend>Exercício</legend>' +
      '<div class="exercise-title"><label>Nome<input name="exercise-name" maxlength="70" required value="' +
      escape(item.name) + '" placeholder="Ex.: Agachamento"></label>' +
      '<button type="button" class="icon-button" data-action="remove-exercise" aria-label="Remover exercício">' +
      icon('close') + '</button></div><div class="exercise-fields">' +
      '<label>Séries<input name="sets" type="number" inputmode="numeric" required min="1" max="30" value="' + item.sets + '"></label>' +
      '<label>Repetições<input name="reps" type="number" inputmode="numeric" required min="1" max="999" value="' + item.reps + '"></label>' +
      '<label>Carga (kg)<input name="weight" type="text" inputmode="decimal" maxlength="7" value="' +
      String(item.weight).replace('.', ',') + '" placeholder="0"></label></div></fieldset>'
  }

  function openEditor(item) {
    const initialDays = item?.days ?? [currentDay]
    const dayInputs = days.map((day, index) => '<label class="day-choice"><input type="checkbox" name="day" value="' +
      index + '"' + (initialDays.includes(index) ? ' checked' : '') + '><span>' + day + '</span></label>').join('')
    openDialog(item ? 'Editar treino' : 'Novo treino',
      '<form id="workout-form" data-id="' + (item?.id ?? id()) + '"><label>Nome do treino<input name="workout-name" maxlength="70" required value="' +
      escape(item?.name ?? '') + '" placeholder="Ex.: Peito e tríceps"></label>' +
      '<fieldset class="editor-days"><legend>Dias da semana</legend><div>' + dayInputs + '</div></fieldset>' +
      '<div id="editor-exercises">' + (item?.exercises.map(exerciseEditor).join('') ?? exerciseEditor()) + '</div>' +
      button('Adicionar exercício', 'add-exercise', 'plus') +
      '<p class="form-error" role="alert" hidden></p><div class="dialog-actions">' +
      (item ? button('Excluir treino', 'delete-workout', '', 'button danger', 'data-id="' + item.id + '"') : '') +
      '<button class="button primary" type="submit">Salvar treino</button></div></form>')
  }

  function saveWorkout(form) {
    const error = form.querySelector('.form-error')
    try {
      const data = new FormData(form)
      const exercises = [...form.querySelectorAll('.editor-exercise')].map(field => {
        const weight = field.querySelector('[name="weight"]').value.trim().replace(',', '.')
        if (weight && !/^\d+(?:\.\d{1,2})?$/.test(weight)) throw new Error('Informe a carga em kg com até duas casas decimais.')
        return exercise({
          id: field.dataset.id, name: field.querySelector('[name="exercise-name"]').value,
          sets: field.querySelector('[name="sets"]').valueAsNumber,
          reps: field.querySelector('[name="reps"]').valueAsNumber, weight: Number(weight)
        })
      })
      const item = workout({ id: form.dataset.id, name: data.get('workout-name'), days: data.getAll('day').map(Number), exercises })
      const exists = profile.workouts.some(existing => existing.id === item.id)
      const workouts = exists ? profile.workouts.map(existing => existing.id === item.id ? item : existing) : [...profile.workouts, item]
      if (!save({ ...profile, workouts })) return
      dialog.close()
      render()
      notify('Treino salvo.')
    } catch (reason) {
      error.textContent = reason.message
      error.hidden = false
    }
  }

  function openSession(item) {
    activeWorkout = item
    const rows = item.exercises.map(value => '<label class="session-row"><input type="checkbox" name="done" value="' +
      value.id + '"><span><strong>' + escape(value.name) + '</strong><span class="muted">' +
      value.sets + ' séries × ' + value.reps + ' repetições' +
      (value.weight ? ' · ' + number.format(value.weight) + ' kg' : '') + '</span></span></label>').join('')
    openDialog(escape(item.name), '<form id="session-form"><p class="muted">Marque os exercícios feitos para incluí-los no histórico.</p>' +
      '<div class="session-list">' + rows + '</div><div class="dialog-actions">' +
      button('Cancelar', 'close', '') + '<button class="button primary" type="submit" disabled>' +
      icon('check') + 'Concluir sessão</button></div></form>')
  }

  function exportBackup() {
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
      confirmDialog('Importar perfil?', 'O arquivo contém ' + labelCount(next.workouts.length, 'treino', 'treinos') +
        ' e ' + labelCount(next.history.length, 'sessão', 'sessões') + '. Ele substituirá o perfil salvo neste aparelho.',
      'Substituir perfil', () => {
        if (!save(next)) return false
        render()
        notify('Perfil importado.')
      })
    } catch (error) {
      notify(error instanceof SyntaxError ? 'O arquivo selecionado não é um JSON válido.' : error.message)
    }
  })

  document.addEventListener('submit', event => {
    const form = event.target
    if (form.id === 'profile-form') {
      event.preventDefault()
      if (save({ ...profile, name: form.elements.name.value.trim() })) {
        storageIssue = false
        document.querySelector('.warning')?.remove()
        const avatar = document.querySelector('.avatar')
        avatar.innerHTML = profile.name ? escape(Array.from(profile.name)[0].toLocaleUpperCase('pt-BR')) : icon('user')
        notify('Perfil salvo.')
      }
    }
    if (form.id === 'workout-form') {
      event.preventDefault()
      saveWorkout(form)
    }
    if (form.id === 'session-form' && activeWorkout) {
      event.preventDefault()
      const checked = new Set(new FormData(form).getAll('done'))
      const exercises = activeWorkout.exercises.filter(item => checked.has(item.id))
      if (!exercises.length) return
      const record = { id: id(), name: activeWorkout.name, completedAt: new Date().toISOString(), exercises }
      if (save({ ...profile, history: [record, ...profile.history] })) {
        dialog.close()
        render()
        notify('Sessão registrada no histórico.')
      }
    }
  })

  dialog.addEventListener('close', () => {
    document.body.append(notice)
    activeWorkout = undefined
  })

  dialog.addEventListener('change', event => {
    const form = event.target.closest('#session-form')
    if (form) form.querySelector('[type="submit"]').disabled = !form.querySelector('input:checked')
  })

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

  const actions = {
    new: () => openEditor(),
    edit: (_, item) => item && openEditor(item),
    start: (_, item) => item && openSession(item),
    close: () => dialog.close(),
    'go-workouts': () => navigate('treinos'),
    day: target => {
      currentDay = Number(target.dataset.day)
      render()
      document.querySelector('.day[data-day="' + currentDay + '"]').focus({ preventScroll: true })
    },
    'add-exercise': target => {
      const list = dialog.querySelector('#editor-exercises')
      if (list.children.length >= 40) {
        notify('Cada treino pode ter até 40 exercícios.')
        return
      }
      list.insertAdjacentHTML('beforeend', exerciseEditor())
      list.lastElementChild.querySelector('input').focus()
    },
    'remove-exercise': target => {
      const field = target.closest('.editor-exercise')
      if (field.parentElement.children.length > 1) {
        const next = field.nextElementSibling || field.previousElementSibling
        field.remove()
        next.querySelector('input').focus()
      } else notify('O treino precisa de pelo menos um exercício.')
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

  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return
    if (dialog.open || main.contains(document.activeElement) && document.activeElement.matches('input')) {
      notify('O perfil mudou em outra janela. Recarregue esta página antes de salvar.')
      return
    }
    try {
      const data = localStorage.getItem(storageKey)
      profile = data ? deserialize(data) : createProfile()
      lastSaved = data
      storageIssue = false
      render()
    } catch {
      notify('O perfil atualizado não pôde ser carregado.')
    }
  })

  document.querySelectorAll('[data-icon]').forEach(element => element.insertAdjacentHTML('afterbegin', icon(element.dataset.icon)))
  updateDate()
  render()
  if (location.protocol !== 'file:' && window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', updateOfflineStatus)
    navigator.serviceWorker.register('./sw.js').catch(() => {
      const status = document.querySelector('#offline-status')
      if (status) status.textContent = 'O modo offline ainda não está pronto. Recarregue a página.'
    })
  }
})()
