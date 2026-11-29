(() => {
  'use strict'

  const createProfile = () => ({ name: '', workouts: [], history: [] })
  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  const isText = (value, max, empty = false) =>
    typeof value === 'string' && value.length <= max && (empty || value.trim().length > 0)
  const intBetween = (value, min, max) => Number.isInteger(value) && value >= min && value <= max
  const isId = value => typeof value === 'string' && /^[a-z0-9-]{1,60}$/.test(value)
  const hasUniqueIds = items => new Set(items.map(item => item.id)).size === items.length
  const isValidDate = value => typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value

  function exercise(value) {
    if (!isRecord(value) || !isId(value.id) || !isText(value.name, 70) ||
      !intBetween(value.sets, 1, 30) || !intBetween(value.reps, 1, 999) ||
      !Number.isFinite(value.weight) || value.weight < 0 || value.weight > 9999) {
      throw new Error('Exercício inválido.')
    }
    return { id: value.id, name: value.name.trim(), sets: value.sets, reps: value.reps, weight: value.weight }
  }

  function exerciseList(values) {
    if (!Array.isArray(values) || values.length < 1 || values.length > 40) throw new Error('Ficha inválida.')
    const items = values.map(exercise)
    if (!hasUniqueIds(items)) throw new Error('Exercícios duplicados no arquivo.')
    return items
  }

  function workout(value) {
    if (!isRecord(value) || !isId(value.id) || !isText(value.name, 70) ||
      !Array.isArray(value.days) || !value.days.every(day => intBetween(day, 0, 6)) ||
      new Set(value.days).size !== value.days.length) throw new Error('Treino inválido.')
    return { id: value.id, name: value.name.trim(), days: [...value.days].sort(), exercises: exerciseList(value.exercises) }
  }

  function session(value) {
    if (!isRecord(value) || !isId(value.id) || !isText(value.name, 70) || !isValidDate(value.completedAt)) {
      throw new Error('Registro inválido.')
    }
    return { id: value.id, name: value.name.trim(), completedAt: value.completedAt, exercises: exerciseList(value.exercises) }
  }

  function serialize(profile) {
    return JSON.stringify({ app: 'GymHome', version: 1, profile })
  }

  function deserialize(text) {
    const envelope = JSON.parse(text.replace(/^\uFEFF/, ''))
    if (!isRecord(envelope) || envelope.app !== 'GymHome' || envelope.version !== 1 || !isRecord(envelope.profile)) {
      throw new Error('Selecione um backup do GymHome no formato JSON.')
    }
    const { name, workouts, history } = envelope.profile
    if (!isText(name, 60, true) || !Array.isArray(workouts) || !Array.isArray(history)) {
      throw new Error('O backup tem dados inválidos ou incompletos.')
    }
    const validatedWorkouts = workouts.map(workout)
    const validatedHistory = history.map(session)
    if (!hasUniqueIds(validatedWorkouts) || !hasUniqueIds(validatedHistory)) throw new Error('O backup contém registros duplicados.')
    return { name: name.trim(), workouts: validatedWorkouts, history: validatedHistory }
  }

  function localDate(value = new Date()) {
    const year = value.getFullYear()
    const month = String(value.getMonth() + 1).padStart(2, '0')
    const day = String(value.getDate()).padStart(2, '0')
    return [year, month, day].join('-')
  }

  globalThis.GymHomeProfile = { createProfile, days, exercise, workout, serialize, deserialize, localDate }
})()
