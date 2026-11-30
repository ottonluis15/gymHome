(() => {
  'use strict'

  const translations = {
    Beginner: 'Iniciante', Novice: 'Novato', Intermediate: 'Intermediário', Advanced: 'Avançado',
    Expert: 'Especialista', Master: 'Mestre', 'Grand Master': 'Grão-mestre', Legendary: 'Lendário',
    Core: 'Tronco', 'Lower Body': 'Parte inferior', 'Upper Body': 'Parte superior', 'Full Body': 'Corpo inteiro',
    Abdominals: 'Abdômen', Abductors: 'Abdutores', Adductors: 'Adutores', Back: 'Costas', Biceps: 'Bíceps',
    Calves: 'Panturrilhas', Chest: 'Peito', Forearms: 'Antebraço', Glutes: 'Glúteos', Hamstrings: 'Posteriores de coxa',
    'Hip Flexors': 'Flexores do quadril', Quadriceps: 'Quadríceps', Shins: 'Tibiais', Shoulders: 'Ombros',
    Trapezius: 'Trapézio', Triceps: 'Tríceps', Bodyweight: 'Peso do corpo', Dumbbell: 'Halteres', Barbell: 'Barra',
    'Pull Up Bar': 'Barra fixa', Cable: 'Polia/Cabo', 'Weight Plate': 'Anilhas', 'Resistance Band': 'Elástico',
    'Stability Ball': 'Bola suíça', 'Gymnastic Rings': 'Argolas', 'Ab Wheel': 'Roda abdominal',
    'Parallette Bars': 'Miniparalelas', 'Slam Ball': 'Bola de impacto', 'Medicine Ball': 'Bola medicinal',
    'Suspension Trainer': 'Fitas de suspensão', Miniband: 'Minifaixa elástica', Sliders: 'Discos deslizantes',
    'EZ Bar': 'Barra W', Landmine: 'Barra ancorada', Superband: 'Faixa elástica longa',
    Macebell: 'Maça longa', 'Indian Club': 'Clava indiana', Clubbell: 'Clava de treino', Tire: 'Pneu',
    'Trap Bar': 'Barra hexagonal', 'Battle Ropes': 'Cordas navais', 'Bulgarian Bag': 'Saco búlgaro',
    'Heavy Sandbag': 'Saco de areia pesado', Sandbag: 'Saco de areia', 'Wall Ball': 'Bola de parede',
    Sled: 'Trenó', 'Climbing Rope': 'Corda de escalada'
  }
  const translate = s => Object.hasOwn(translations, s) ? translations[s] : s
  function videoId(value) {
    try {
      const u = new URL(value)
      if (!['http:', 'https:'].includes(u.protocol)) return ''
      let id = ''
      if (u.hostname === 'youtu.be') id = u.pathname.slice(1)
      if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(u.hostname)) {
        id = u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(?:shorts|embed|live)\/([^/]+)$/.exec(u.pathname)?.[1]
      }
      return /^[\w-]{11}$/.test(id || '') ? id : ''
    } catch { return '' }
  }

  function rowId(key, seen) {
    const occurrence = (seen.get(key) || 0) + 1
    seen.set(key, occurrence)
    let hash = 2166136261
    for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
    return 'ff-' + (hash >>> 0).toString(36) + '-' + occurrence
  }

  function translateExisting(exercises, rows) {
    const seen = new Map()
    const originals = new Map()
    for (const [name, , , equipment] of rows) {
      const key = name.trim().toLowerCase()
      originals.set(rowId(key, seen), { name, equipment })
    }
    return exercises.map(ex => {
      const source = originals.get(ex.id)
      if (!source) return ex
      return { ...ex, name: ex.name === source.name ? GymHomeNamePT(source.name) : ex.name,
        equipment: ex.equipment === source.equipment ? translate(ex.equipment) : ex.equipment }
    })
  }

  function merge(existing, rows, update = false) {
    const result = existing.slice()
    const byId = new Map(result.map((ex, i) => [ex.id, i]))
    const byName = new Map(result.map((ex, i) => [ex.name.toLowerCase(), i]))
    const seen = new Map()
    for (const [name, difficulty, muscleGroup, equipment, bodyRegion, short, deep] of rows) {
      const key = name.trim().toLowerCase()
      const id = rowId(key, seen)
      const index = byId.get(id) ?? (seen.get(key) === 1 ? byName.get(key) : undefined)
      const fields = { difficulty: translate(difficulty), muscleGroup: translate(muscleGroup),
        equipment: translate(equipment), bodyRegion: translate(bodyRegion), demo: videoId(short), explanation: videoId(deep) }
      if (index === undefined) {
        byId.set(id, result.length)
        result.push({ id, name: GymHomeNamePT(name), ...fields, notes: '', type: /\b(?:hold|isometric|plank)\b/i.test(name) && !/\b(?:to|with|row|tap|jack|rotation)\b/i.test(name) ? 'time' : 'reps' })
      } else if (update || !result[index].difficulty) {
        result[index] = { ...result[index], ...fields }
      }
    }
    return result
  }
  globalThis.GymHomeCatalog = { merge, videoId, translateExisting }
})()
