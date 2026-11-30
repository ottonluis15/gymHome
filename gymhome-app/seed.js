(() => {
  'use strict'

  // IDs estáveis independem da posição do cadastro nas fichas do usuário.
  const groups = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Antebraço', 'Abdômen', 'Lombar', 'Glúteos', 'Quadríceps', 'Posteriores de coxa', 'Panturrilhas', 'Corpo inteiro', 'Cardio']
  const equipment = ['Peso do corpo', 'Halteres', 'Barra', 'Anilhas', 'Máquina', 'Polia/Cabo', 'Kettlebell', 'Elástico', 'Banco', 'Barra fixa', 'Nenhum']
  const entries = [
    ['Peito', 'Peso do corpo', 'Flexão de braços', 'Flexão com joelhos apoiados'],
    ['Peito', 'Halteres', 'Supino com halteres', 'Crucifixo com halteres'],
    ['Peito', 'Barra', 'Supino reto com barra', 'Supino inclinado com barra'],
    ['Peito', 'Polia/Cabo', 'Crucifixo na polia'],
    ['Costas', 'Barra fixa', 'Barra fixa pronada', 'Barra fixa supinada'],
    ['Costas', 'Halteres', 'Remada unilateral', 'Remada curvada com halteres'],
    ['Costas', 'Polia/Cabo', 'Remada baixa', 'Puxada frontal'],
    ['Costas', 'Elástico', 'Remada com elástico'],
    ['Ombros', 'Halteres', 'Elevação lateral', 'Elevação frontal', 'Desenvolvimento com halteres', 'Crucifixo inverso'],
    ['Ombros', 'Polia/Cabo', 'Face pull'],
    ['Bíceps', 'Barra', 'Rosca direta com barra', 'Rosca inversa com barra'],
    ['Bíceps', 'Halteres', 'Rosca alternada', 'Rosca martelo', 'Rosca concentrada'],
    ['Tríceps', 'Polia/Cabo', 'Tríceps com corda', 'Tríceps na polia com barra'],
    ['Tríceps', 'Halteres', 'Tríceps francês', 'Tríceps coice'],
    ['Tríceps', 'Banco', 'Tríceps no banco'],
    ['Antebraço', 'Halteres', 'Flexão de punho', 'Extensão de punho'],
    ['Antebraço', 'Anilhas', 'Sustentação de anilhas'],
    ['Abdômen', 'Peso do corpo', 'Abdominal curto', 'Abdominal bicicleta', 'Elevação de pernas', 'Prancha isométrica', 'Prancha lateral'],
    ['Lombar', 'Peso do corpo', 'Extensão lombar no solo', 'Perdigueiro'],
    ['Lombar', 'Banco', 'Extensão lombar no banco'],
    ['Glúteos', 'Peso do corpo', 'Ponte de glúteos', 'Ponte isométrica', 'Ponte unilateral'],
    ['Glúteos', 'Elástico', 'Abdução de quadril com elástico', 'Caminhada lateral com elástico'],
    ['Glúteos', 'Barra', 'Elevação pélvica com barra'],
    ['Quadríceps', 'Peso do corpo', 'Agachamento livre', 'Agachamento na parede', 'Agachamento isométrico', 'Afundo alternado'],
    ['Quadríceps', 'Máquina', 'Leg press', 'Cadeira extensora'],
    ['Quadríceps', 'Kettlebell', 'Agachamento goblet'],
    ['Posteriores de coxa', 'Barra', 'Levantamento romeno com barra'],
    ['Posteriores de coxa', 'Halteres', 'Stiff com halteres', 'Stiff unilateral'],
    ['Posteriores de coxa', 'Máquina', 'Mesa flexora', 'Cadeira flexora'],
    ['Panturrilhas', 'Peso do corpo', 'Elevação de calcanhares', 'Panturrilha unilateral'],
    ['Panturrilhas', 'Máquina', 'Panturrilha sentada', 'Panturrilha no leg press'],
    ['Corpo inteiro', 'Peso do corpo', 'Burpee', 'Escalador'],
    ['Corpo inteiro', 'Kettlebell', 'Swing com kettlebell'],
    ['Cardio', 'Nenhum', 'Polichinelo', 'Corrida estacionária', 'Marcha no lugar', 'Corrida com joelhos altos'],
    ['Cardio', 'Máquina', 'Bicicleta ergométrica']
  ]
  const calisthenics = [
    ['Peito', 'Peso do corpo', 'Flexão na parede', 'Flexão com pausa', 'Flexão com mãos afastadas', 'Flexão arqueiro'],
    ['Peito', 'Banco', 'Flexão inclinada no banco', 'Flexão declinada no banco'],
    ['Tríceps', 'Peso do corpo', 'Flexão diamante', 'Flexão com mãos próximas', 'Extensão de tríceps na parede'],
    ['Ombros', 'Peso do corpo', 'Flexão pike', 'Flexão escapular', 'Deslizamento de braços na parede'],
    ['Costas', 'Peso do corpo', 'Anjo invertido no solo', 'Elevação de braços em Y no solo', 'Elevação de braços em W no solo'],
    ['Costas', 'Barra fixa', 'Retração escapular na barra', 'Remada australiana na barra baixa', 'Barra fixa negativa'],
    ['Bíceps', 'Barra fixa', 'Remada australiana supinada', 'Sustentação em barra supinada'],
    ['Antebraço', 'Barra fixa', 'Suspensão na barra fixa'],
    ['Abdômen', 'Peso do corpo', 'Prancha alta', 'Prancha com toque no ombro', 'Prancha lateral com elevação de quadril', 'Inseto morto', 'Abdominal reverso', 'Canoa isométrica', 'Canoa agrupada'],
    ['Abdômen', 'Barra fixa', 'Elevação de joelhos na barra'],
    ['Lombar', 'Peso do corpo', 'Perdigueiro isométrico', 'Superman alternado'],
    ['Quadríceps', 'Peso do corpo', 'Afundo reverso', 'Afundo estático', 'Afundo lateral', 'Agachamento com pausa', 'Agachamento sumô'],
    ['Quadríceps', 'Banco', 'Subida no banco', 'Agachamento búlgaro'],
    ['Glúteos', 'Peso do corpo', 'Abdução de quadril deitado', 'Extensão de quadril em quatro apoios', 'Ponte com marcha'],
    ['Posteriores de coxa', 'Peso do corpo', 'Caminhada de calcanhares em ponte', 'Ponte de alavanca longa', 'Bom dia sem carga'],
    ['Panturrilhas', 'Peso do corpo', 'Elevação de calcanhares com joelhos flexionados', 'Sustentação na ponta dos pés'],
    ['Corpo inteiro', 'Peso do corpo', 'Caminhada do urso', 'Prancha do urso', 'Caminhada das mãos'],
    ['Cardio', 'Peso do corpo', 'Polichinelo sem salto', 'Deslocamento lateral', 'Escalador cruzado']
  ]
  const timed = new Set(['Sustentação de anilhas', 'Prancha isométrica', 'Prancha lateral', 'Ponte isométrica',
    'Agachamento na parede', 'Agachamento isométrico', 'Corrida estacionária', 'Marcha no lugar',
    'Corrida com joelhos altos', 'Bicicleta ergométrica', 'Sustentação em barra supinada', 'Suspensão na barra fixa',
    'Prancha alta', 'Canoa isométrica', 'Canoa agrupada', 'Perdigueiro isométrico', 'Sustentação na ponta dos pés',
    'Prancha do urso', 'Caminhada do urso', 'Deslocamento lateral'])
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  function makeExercises(rows) {
    return rows.flatMap(([muscleGroup, equipment, ...names]) => names.map(name => ({
      id: 'base-' + normalize(name).replace(/ +/g, '-'), name, muscleGroup, equipment,
      type: timed.has(name) ? 'time' : 'reps', notes: ''
    })))
  }
  const initialExercises = () => makeExercises([...entries, ...calisthenics])
  const newExercises = () => makeExercises(calisthenics)
  globalThis.GymHomeSeed = { newExercises, groups, equipment, normalize, initialExercises }
})()
