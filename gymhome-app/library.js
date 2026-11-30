(() => {
  'use strict'

  const P = globalThis.GymHomeProfile
  const filters = () => ({ query: '', group: '', equipment: '', difficulty: '', type: '', bodyRegion: '' })

  function createLibrary(ui) {
    const { escape, button, openDialog, confirmDialog, notify } = ui
    const libraryFilters = filters()
    let pickerFilters = filters()
    let limit = 60
    let selected = new Set()
    let draft
    let fromEditor = false

    function options(values, current, placeholder) {
      return '<option value="">' + placeholder + '</option>' + values.map(value =>
        '<option value="' + escape(value) + '"' + (current === value ? ' selected' : '') + '>' + escape(value) + '</option>').join('')
    }

    function choices(field, defaults) {
      return [...new Set([...defaults, ...ui.profile().exercises.map(ex => ex[field]).filter(Boolean)])]
    }

    function browser(picker) {
      const f = picker ? pickerFilters : libraryFilters
      return '<section class="exercise-browser" data-picker="' + picker + '"><div class="filters">' +
        '<label>Pesquisar por nome<input type="search" data-filter="query" value="' + escape(f.query) + '"></label>' +
        '<label>Grupo muscular<select data-filter="group">' + options(choices('muscleGroup', P.groups), f.group, 'Todos os grupos') + '</select></label>' +
        '<label>Equipamento<select data-filter="equipment">' + options(choices('equipment', P.equipment), f.equipment, 'Todos os equipamentos') +
        '</select></label><label>Nível<select data-filter="difficulty">' +
        options(choices('difficulty', ['Iniciante', 'Novato', 'Intermediário', 'Avançado', 'Especialista', 'Mestre', 'Grão-mestre', 'Lendário']), f.difficulty, 'Todos os níveis') + '</select></label>' +
        '<label>Tipo<select data-filter="type"><option value="">Todos os tipos</option>' +
        '<option value="reps"' + (f.type === 'reps' ? ' selected' : '') + '>Por repetições</option>' +
        '<option value="time"' + (f.type === 'time' ? ' selected' : '') + '>Por tempo</option></select></label>' +
        '<label>Região do corpo<select data-filter="bodyRegion">' + options(choices('bodyRegion', []), f.bodyRegion, 'Todas as regiões') +
        '</select></label>' + button('Limpar filtros', 'clear-filters') + '</div>' +
        '<p class="result-count muted" role="status"></p><div class="results"></div></section>'
    }

    function screen() {
      return ui.heading('BIBLIOTECA', 'Exercícios', 'Pesquise pelo nome ou combine os filtros para encontrar um exercício.',
        '<div class="tools">' + button('Importar planilha', 'import-workbook', 'upload') +
        button('Criar exercício', 'create-library', 'plus', 'button primary') + '</div>') +
        '<input type="file" id="xlsx-file" accept=".xlsx" hidden>' + browser(false)
    }

    function refresh(root) {
      if (!root) return
      const picker = root.dataset.picker === 'true'
      const f = picker ? pickerFilters : libraryFilters
      const query = P.normalize(f.query)
      const rows = ui.profile().exercises.filter(ex => P.normalize(ex.name).includes(query) &&
        (!f.group || ex.muscleGroup === f.group) && (!f.equipment || ex.equipment === f.equipment) &&
        (!f.difficulty || ex.difficulty === f.difficulty) && (!f.type || ex.type === f.type) &&
        (!f.bodyRegion || ex.bodyRegion === f.bodyRegion))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
      root.querySelector('.result-count').textContent = rows.length + (rows.length === 1 ? ' exercício encontrado' : ' exercícios encontrados') +
        (picker ? ' · Selecionados: ' + selected.size : '')
      root.querySelector('.results').innerHTML = rows.length ? rows.slice(0, limit).map(ex => {
        const description = escape([ex.muscleGroup || 'Sem grupo', ex.equipment || 'Sem equipamento cadastrado',
          ex.type === 'time' ? 'Por tempo' : 'Por repetições', 'Nível: ' + (ex.difficulty || 'Não informado'), 'Região: ' + (ex.bodyRegion || 'Não informada')].join(' · '))
        const title = '<strong>' + escape(ex.name) + '</strong><small>' + description + '</small>'
        if (picker) return '<label class="pick-row"><input type="checkbox" data-pick="' + ex.id + '"' +
          (selected.has(ex.id) ? ' checked' : '') + '><span>' + title + '</span></label>'
        return '<article class="card library-card"><button type="button" class="exercise-summary" data-action="exercise-details" data-id="' + ex.id + '">' + title + (ex.notes ? '<p>' + escape(ex.notes) + '</p>' : '') +
          '</button>' + button('Editar', 'edit-exercise', 'pencil', 'button secondary', 'data-id="' + ex.id +
          '" aria-label="Editar ' + escape(ex.name) + '"') + '</article>'
      }).join('') : '<div class="empty">Nenhum exercício encontrado. Ajuste os filtros ou crie um exercício.</div>'
      if (rows.length > limit) root.querySelector('.results').insertAdjacentHTML('beforeend', button('Mostrar mais exercícios', 'more-results'))
      const add = root.parentElement.querySelector('[data-action="add-picked"]')
      if (add) add.disabled = selected.size === 0
    }

    function filterChange(target) {
      if (target.id === 'xlsx-file') { importWorkbook(target); return }
      if (target.dataset.pick) {
        if (target.checked) selected.add(target.dataset.pick)
        else selected.delete(target.dataset.pick)
        const root = target.closest('.exercise-browser')
        const count = root.querySelector('.result-count')
        count.textContent = count.textContent.replace(/Selecionados: \d+$/, 'Selecionados: ' + selected.size)
        root.parentElement.querySelector('[data-action="add-picked"]').disabled = !selected.size
        return
      }
      if (!target.dataset.filter) return
      const root = target.closest('.exercise-browser')
      const f = root.dataset.picker === 'true' ? pickerFilters : libraryFilters
      limit = 60
      f[target.dataset.filter] = target.value
      refresh(root)
    }

    async function importWorkbook(input) {
      const file = input.files[0]
      input.value = ''
      if (!file) return
      try {
        const rows = await GymHomeReadWorkbook(file)
        confirmDialog('Importar planilha?', rows.length + ' linhas lidas. Adicionar exercícios novos e atualizar as informações dos correspondentes?', 'Importar', () => {
          const profile = ui.profile()
          const exercises = GymHomeCatalog.merge(profile.exercises, rows, true)
          if (!ui.save({ ...profile, exercises })) return false
          ui.render()
          notify('Planilha importada.')
        })
      } catch (error) { notify('Falha ao importar a planilha. ' + error.message) }
    }

    function details(target) {
      const ex = ui.profile().exercises.find(value => value.id === target.dataset.id)
      if (!ex) return
      const fields = [['Nível de dificuldade', ex.difficulty], ['Grupo muscular', ex.muscleGroup],
        ['Equipamento principal', ex.equipment], ['Região do corpo', ex.bodyRegion]]
      const videos = [['Demonstração curta', ex.demo], ['Explicação detalhada', ex.explanation]].filter(([, id]) => id)
      const links = videos.map(([label, id]) =>
        '<a class="video-card" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener noreferrer">' +
        '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"><span>' + label + ' no YouTube</span></a>').join('')
      openDialog(ex.name, '<dl class="catalog-fields">' + fields.map(([label, value]) =>
        '<dt>' + label + '</dt><dd>' + escape(value || 'Não informado') + '</dd>').join('') + '</dl>' +
        (ex.notes ? '<p>' + escape(ex.notes) + '</p>' : '') + '<h3>Vídeos</h3>' +
        (links ? '<div class="video-list">' + links + '</div><p class="muted">Miniaturas e vídeos precisam de internet.</p>' :
          '<p class="muted">Nenhum vídeo cadastrado para este exercício.</p>'))
    }

    function clearFilters(target) {
      const root = target.closest('.exercise-browser')
      Object.assign(root.dataset.picker === 'true' ? pickerFilters : libraryFilters, filters())
      root.querySelectorAll('[data-filter]').forEach(field => { field.value = '' })
      refresh(root)
      root.querySelector('input').focus()
    }

    function openExercise(ex, inEditor) {
      fromEditor = inEditor
      const value = ex || { id: P.newId(), name: '', muscleGroup: '', equipment: '', type: 'reps', notes: '' }
      openDialog(ex ? 'Editar exercício' : 'Criar exercício',
        '<form id="exercise-form" data-id="' + value.id + '"><label>Nome<input name="name" required maxlength="160" value="' + escape(value.name) +
        '"></label><label>Grupo muscular<select name="muscleGroup">' + options(choices('muscleGroup', P.groups), value.muscleGroup, 'Sem categoria') +
        '</select></label><label>Equipamento<select name="equipment">' + options(choices('equipment', P.equipment), value.equipment, 'Sem categoria') +
        '</select></label><label>Nível de dificuldade<input name="difficulty" maxlength="80" value="' + escape(value.difficulty || '') +
        '"></label><label>Região do corpo<input name="bodyRegion" maxlength="80" value="' + escape(value.bodyRegion || '') +
        '"></label><label>Tipo<select name="type"><option value="reps">Repetições</option><option value="time"' +
        (value.type === 'time' ? ' selected' : '') + '>Tempo</option></select></label><label>Observações (opcional)<textarea name="notes" maxlength="800">' +
        escape(value.notes) + '</textarea></label><p class="form-error" role="alert"></p><div class="dialog-actions">' +
        (ex ? button('Excluir exercício', 'delete-exercise', '', 'button danger', 'data-id="' + ex.id + '"') : '') +
        '<button type="submit" class="button primary">Salvar exercício</button></div></form>', inEditor ? () => editor('draft-create') : null)
    }

    function removeExercise(target) {
      const ref = target.dataset.id
      const affected = ui.profile().workouts.filter(w => w.items.some(i => i.exerciseId === ref))
      const empty = affected.filter(w => w.items.every(i => i.exerciseId === ref))
      let message = 'Excluir este exercício da biblioteca?'
      if (affected.length) message += ' Ele também será removido de ' + affected.length + ' treino(s).'
      if (empty.length) message += ' Estes treinos ficarão vazios e serão excluídos: ' + empty.map(w => w.name).join(', ') + '.'
      confirmDialog('Excluir exercício?', message, 'Confirmar exclusão', () => {
        if (!ui.save(P.removeExercise(ui.profile(), ref))) return false
        ui.render()
        notify('Exercício excluído.')
      }, true, () => openExercise(ui.profile().exercises.find(ex => ex.id === ref), false))
    }

    function saveExercise(form) {
      const original = ui.profile().exercises.find(ex => ex.id === form.dataset.id)
      const value = P.exercise({ ...original, ...Object.fromEntries(new FormData(form)), id: form.dataset.id })
      const profile = ui.profile()
      const old = profile.exercises.find(ex => ex.id === value.id)
      const changed = old && old.type !== value.type && profile.workouts.some(w => w.items.some(i => i.exerciseId === value.id))
      if (changed && !window.confirm('Converter os itens deste exercício nas fichas para ' +
        (value.type === 'time' ? '30 segundos' : '12 repetições') + ' por série? As séries e cargas serão mantidas.')) return
      const workouts = changed ? profile.workouts.map(w => ({ ...w, items: w.items.map(i => i.exerciseId === value.id ?
        { ...defaultItem(value), sets: i.sets, weight: i.weight } : i) })) : profile.workouts
      const exercises = old ? profile.exercises.map(ex => ex.id === value.id ? value : ex) : [...profile.exercises, value]
      if (!ui.save({ ...profile, exercises, workouts })) return
      ui.render()
      if (fromEditor) {
        draft.items.push(defaultItem(value))
        editor('draft-create')
      } else ui.closeDialog()
      notify('Exercício salvo.')
    }

    function defaultItem(ex) {
      return { exerciseId: ex.id, sets: 3, ...(ex.type === 'time' ? { durationSeconds: 30 } : { reps: 12 }), weight: 0 }
    }

    function begin(workout) {
      draft = workout ? JSON.parse(JSON.stringify(workout)) : {
        id: P.newId(), name: '', days: [ui.day()], items: [], restSeconds: 60
      }
      editor()
    }

    function numerical(label, key, value, min, max, decimal = false) {
      return '<label>' + label + '<input name="' + key + '" type="' + (decimal ? 'text' : 'number') + '" inputmode="' +
        (decimal ? 'decimal' : 'numeric') + '" ' + (decimal ? '' : 'required min="' + min + '" max="' + max + '"') +
        ' value="' + escape(value) + '"></label>'
    }

    function draftRow(item, index) {
      const ex = ui.profile().exercises.find(ex => ex.id === item.exerciseId)
      const action = (name, label, disabled) => button(label, name, '', 'button secondary',
        'data-index="' + index + '" aria-label="' + label + ' ' + escape(ex.name) + '"' + (disabled ? ' disabled' : ''))
      return '<fieldset class="editor-exercise" data-row="' + index + '"><legend>' + (index + 1) + '. ' + escape(ex.name) +
        '</legend><div class="exercise-fields">' + numerical('Séries', 'sets', item.sets, 1, 30) +
        (ex.type === 'time' ? numerical('Segundos por série', 'durationSeconds', item.durationSeconds, 5, 3600) :
          numerical('Repetições', 'reps', item.reps, 1, 999)) + numerical('Carga (kg)', 'weight', item.weight, 0, 9999, true) +
        '</div><div class="tools">' + action('move-up', 'Subir', index === 0) + action('move-down', 'Descer', index === draft.items.length - 1) +
        action('remove-row', 'Remover', false) + '</div></fieldset>'
    }

    function editor(focusAction) {
      const existing = ui.profile().workouts.some(w => w.id === draft.id)
      openDialog(existing ? 'Editar treino' : 'Novo treino', '<form id="workout-form"><label>Nome do treino<input name="name" required maxlength="160" value="' +
        escape(draft.name) + '"></label><fieldset class="editor-days"><legend>Dias da semana</legend><div>' +
        P.days.map((d, i) => '<label class="day-choice"><input type="checkbox" name="day" value="' + i + '"' +
          (draft.days.includes(i) ? ' checked' : '') + '><span>' + d + '</span></label>').join('') + '</div></fieldset>' +
        numerical('Descanso entre séries (segundos)', 'restSeconds', draft.restSeconds, 5, 3600) +
        '<h3>Exercícios do treino</h3>' + draft.items.map(draftRow).join('') +
        '<div class="tools">' + button('Buscar exercício', 'draft-search', 'list') + button('Criar exercício', 'draft-create', 'plus') +
        '</div><p class="form-error" role="alert"></p><div class="dialog-actions">' +
        (existing ? button('Excluir treino', 'delete-workout', '', 'button danger', 'data-id="' + draft.id + '"') : '') +
        '<button class="button primary" type="submit">Salvar treino</button></div></form>')
      if (focusAction) document.querySelector('#dialog [data-action="' + focusAction + '"]')?.focus()
    }

    function capture() {
      const form = document.querySelector('#workout-form')
      const values = new FormData(form)
      draft.name = values.get('name')
      draft.days = values.getAll('day').map(Number)
      draft.restSeconds = values.get('restSeconds')
      form.querySelectorAll('[data-row]').forEach(row => {
        for (const field of row.querySelectorAll('input')) draft.items[Number(row.dataset.row)][field.name] = field.value
      })
    }

    function saveWorkout() {
      capture()
      if (!draft.items.length) throw new Error('Adicione pelo menos um exercício.')
      const items = draft.items.map(row => {
        const weight = String(row.weight).trim().replace(',', '.')
        if (weight && !/^\d+(?:\.\d+)?$/.test(weight)) throw new Error('Informe uma carga numérica em kg.')
        return { exerciseId: row.exerciseId, weight: Number(weight), sets: Number(row.sets),
          ...(row.reps === undefined ? { durationSeconds: Number(row.durationSeconds) } : { reps: Number(row.reps) }) }
      })
      const value = P.workout({ ...draft, restSeconds: Number(draft.restSeconds), items },
        new Map(ui.profile().exercises.map(ex => [ex.id, ex])))
      const workouts = ui.profile().workouts.filter(w => w.id !== value.id)
      const index = ui.profile().workouts.findIndex(w => w.id === value.id)
      workouts.splice(index < 0 ? workouts.length : index, 0, value)
      if (!ui.save({ ...ui.profile(), workouts })) return
      ui.closeDialog()
      ui.render()
      notify('Treino salvo.')
    }

    function pick() {
      capture()
      if (draft.items.length >= 40) return notify('Cada treino pode ter até 40 exercícios.')
      pickerFilters = filters()
      selected = new Set()
      openDialog('Buscar exercício', browser(true) + '<div class="dialog-actions">' + button('Voltar', 'close') +
        button('Adicionar selecionados', 'add-picked', 'plus', 'button primary') + '</div>', () => editor('draft-search'))
      refresh(document.querySelector('#dialog .exercise-browser'))
      document.querySelector('#dialog input[type="search"]').focus()
    }

    function addPicked() {
      if (draft.items.length + selected.size > 40) return notify('A seleção ultrapassa o limite de 40 itens por treino.')
      const lookup = new Map(ui.profile().exercises.map(ex => [ex.id, ex]))
      for (const id of selected) draft.items.push(defaultItem(lookup.get(id)))
      editor('draft-search')
    }

    function move(target, direction) {
      capture()
      const index = Number(target.dataset.index)
      const [row] = draft.items.splice(index, 1)
      if (direction) draft.items.splice(index + direction, 0, row)
      editor()
      const next = Math.max(0, Math.min(draft.items.length - 1, index + direction))
      const nextRow = document.querySelector('[data-row="' + next + '"]')
      ;(nextRow?.querySelector('input') || document.querySelector('[data-action="draft-search"]')).focus()
    }

    return { screen, refresh, filterChange, begin, saveExercise, saveWorkout, actions: {
      'exercise-details': details, 'import-workbook': () => document.querySelector('#xlsx-file').click(),
      'more-results': target => { limit += 60; refresh(target.closest('.exercise-browser')) },
      'clear-filters': clearFilters, 'create-library': () => openExercise(null, false),
      'edit-exercise': target => openExercise(ui.profile().exercises.find(ex => ex.id === target.dataset.id), false),
      'delete-exercise': removeExercise, 'draft-search': pick, 'add-picked': addPicked,
      'draft-create': () => {
        capture()
        if (draft.items.length >= 40) return notify('Cada treino pode ter até 40 exercícios.')
        openExercise(null, true)
      },
      'move-up': target => move(target, -1), 'move-down': target => move(target, 1), 'remove-row': target => move(target, 0)
    } }
  }
  globalThis.GymHomeLibrary = createLibrary
})()
