(() => {
  'use strict'

  // Longest phrases first: a push press and a bench press are different movements.
  function glossary(source) {
    return source.trim().split('\n').map(line => line.trim().split('|')).sort((a, b) => b[0].length - a[0].length)
  }
  const movements = glossary(`
pallof press|Pressão anti-rotação Pallof
spider curl|Rosca aranha
inverted hang|Suspensão invertida
hip rotation|Rotação de quadril
hip rotations|Rotações de quadril
hanging oblique knee raise|Elevação oblíqua de joelhos em suspensão
otis up|Abdominal Otis
v up pass|Abdominal em V com passagem da bola
v up pass through|Abdominal em V com passagem da bola entre as pernas
reach through|Alcance por baixo do tronco
knee to elbow|Aproximação do joelho ao cotovelo
side raise|Elevação lateral
glute kickback|Extensão de quadril para trás
cha cha|Passos em cha-cha
wall sit|Agachamento isométrico na parede
dead hang|Suspensão passiva
rack pull|Levantamento terra a partir dos suportes
arm bar|Estabilização do ombro com rotação do tronco
bottoms up|Elevação da base
oblique twist|Rotação oblíqua
bent press|Desenvolvimento com inclinação lateral do tronco
turkish sit up|Abdominal turco
dead clean|Levantamento ao peito a partir do chão
dead snatch|Arranco a partir do chão
360|Giro de 360 graus
pass through|Passagem por baixo
body saw|Prancha serrote
plank jack|Prancha com abertura e fechamento das pernas
toes to rope|Elevação dos pés até a corda
toes to bar|Elevação dos pés até a barra
plank knee to elbow|Prancha com joelho ao cotovelo
archer push up|Flexão arqueiro
handstand push up|Flexão em parada de mãos
feet elevated push up|Flexão com pés elevados
skater squat|Agachamento do patinador
squat snatch|Arranco com recepção em agachamento
squat clean|Levantamento ao peito com recepção em agachamento
bent arm press handstand|Subida à parada de mãos com os braços flexionados
press handstand|Subida à parada de mãos por força
russian step up|Subida russa no apoio
single leg raise|Elevação de uma perna
hip to halo|Giro da altura do quadril ao redor da cabeça
internal and external rotation|Rotação interna e externa
internal and external rotations|Rotações internas e externas
shoulder external rotation 90 degrees|Rotação externa de ombro a 90 graus
dead bug|Inseto morto
bird dog|Perdigueiro
glute bridge|Ponte de glúteos
russian twist|Rotação russa
bicycle crunch|Abdominal bicicleta
cocoon crunch|Abdominal casulo
crunch|Abdominal curto
knee raise|Elevação de joelhos
leg raise|Elevação de pernas
calf raise|Elevação de panturrilhas
front raise|Elevação frontal
lateral raise|Elevação lateral
raise|Elevação
mountain climber|Escalador
push up|Flexão de braços
pull up|Barra fixa pronada
chin up|Barra fixa supinada
muscle up|Subida na barra com transição para apoio
step up|Subida no apoio
get up|Levantada
turkish get up|Levantamento turco
sit up|Abdominal completo
v up|Abdominal em V
knee tuck|Recolhimento de joelhos
v sit|Sustentação em V
l sit|Sustentação em L
heel taps|Toques nos calcanhares
flutter kicks|Tesoura de pernas
forearm plank|Prancha nos antebraços
side plank|Prancha lateral
plank|Prancha
ab circles|Círculos com as pernas
stir the pot|Prancha com círculos dos antebraços
kick through|Passagem de perna por baixo do corpo
rollout|Extensão do tronco com deslize
archer row|Remada arqueiro
bent over row|Remada curvada
upright row|Remada alta
inverted row|Remada invertida
row|Remada
bear crawl|Caminhada do urso
walkout|Caminhada das mãos
climb|Escalada
external rotation|Rotação externa
internal rotation|Rotação interna
rotations|Rotações
rotation|Rotação
fire hydrant|Abdução de quadril em quatro apoios
chop|Rotação diagonal do tronco
walking lunge|Avanço em caminhada
curtsy lunge|Afundo cruzado
reverse lunge|Afundo reverso
forward lunge|Afundo à frente
lateral lunge|Afundo lateral
lunge|Afundo
windmill|Moinho
hollow body hold|Canoa isométrica
hold|Sustentação isométrica
bench press|Supino
floor press|Supino no chão
overhead press|Desenvolvimento acima da cabeça
push press|Desenvolvimento com impulso
chest press|Pressão de peito
z press|Desenvolvimento Z
press|Pressão
romanian deadlift|Levantamento terra romeno
sumo deadlift|Levantamento terra sumô
deadlift|Levantamento terra
hip extension|Extensão de quadril
tricep extension|Extensão de tríceps
extension|Extensão
extensions|Extensões
clamshell|Abdução de quadril em concha
hip abduction|Abdução de quadril
hip adduction|Adução de quadril
hip thrust|Elevação pélvica
frog pump|Ponte de glúteos em borboleta
kickback|Coice
walk|Caminhada
shrug|Encolhimento de ombros
face pull|Puxada ao rosto
high pull|Puxada alta
pull|Puxada
hammer curl|Rosca martelo
preacher curl|Rosca Scott
concentration curl|Rosca concentrada
bicep curl|Rosca de bíceps
hamstring curl|Flexão de joelhos
leg curl|Flexão de joelhos
wrist curl|Flexão de punhos
curl|Rosca
thruster|Agachamento com desenvolvimento
pushdown|Extensão para baixo
cobra|Extensão em cobra
carry|Caminhada com carga
pullover|Pulôver
lat pulldown|Puxada dorsal
pulldown|Puxada de cima para baixo
skull crusher|Tríceps testa
handstand|Parada de mãos
halo|Giro ao redor da cabeça
split jerk|Arremesso em tesoura
push jerk|Arremesso com flexão de joelhos
jerk|Arremesso
burpee|Burpee
steering wheel|Rotação de volante
bulgarian split squat|Agachamento búlgaro
split squat|Agachamento em base dividida
cossack squat|Agachamento cossaco
goblet squat|Agachamento em taça
pistol squat|Agachamento unilateral pistol
front squat|Agachamento frontal
back squat|Agachamento com carga nas costas
squat|Agachamento
swing|Balanço
snatch|Arranco
power clean|Levantamento ao peito em potência
clean|Levantamento ao peito
hyperextension|Hiperextensão
good morning|Flexão de quadril bom-dia
skater jump|Salto do patinador
squat jump|Agachamento com salto
jump|Salto
roll|Rolamento
pull through|Tração entre as pernas
nordic|Flexão nórdica
dragon flag|Bandeira do dragão
flag|Bandeira
dislocates|Mobilização de ombros
windshield wiper|Limpador de para-brisa
balance|Equilíbrio
manna|Manna
front lever|Alavanca frontal
back lever|Alavanca dorsal
lever|Alavanca
circle|Círculo
circles|Círculos
rock|Balanço do corpo
around the world|Volta ao mundo
planche|Prancha em suspensão sobre as mãos
airplane|Avião
dip|Flexão de braços em apoio nas paralelas
dips|Flexões em apoio
pullout|Puxada para fora
iron cross|Crucifixo nas argolas
catch|Recepção
skin the cat|Giro em suspensão
reverse fly|Crucifixo inverso
fly|Crucifixo
crow pose|Postura do corvo
march|Marcha
knees to elbows|Joelhos aos cotovelos
teacup|Giro da xícara
wave|Ondulação
pivot|Pivô
transfer|Transferência
shield cast|Giro de escudo
cast|Giro por trás da cabeça
mill|Moinho
pendulum|Pêndulo
swipe|Balanço com giro
flexion|Flexão
lean|Inclinação
spin|Giro
clap|Palma
whip|Chicote
stand|Apoio
lift|Elevação
maltese|Cruz maltesa
scaption|Elevação no plano escapular
drag|Arrasto
flip|Virada
angels|Arcos com os braços
jumping jack|Polichinelo
pull apart|Abertura com elástico
toss|Lançamento
gunslinger|Balanço estilo pistoleiro
uppercut|Gancho ascendente
saw|Prancha serrote
sprint|Corrida de velocidade
slam|Arremesso ao chão
bridge|Ponte
hang|Suspensão
pike|Elevação em V invertido
rope|Corda
push|Empurrada
`)
  const qualifiers = glossary(`
knee hover|com joelhos suspensos
l sit|em L
walkout|com caminhada das mãos
feet on wall|com pés na parede
front flag|em bandeira frontal
horn grip|com pegada nas alças
v grip|com pegador em V
single|com um apoio
snatch grip|com pegada de arranco
block pull|a partir dos blocos
arm|de braços
face the wall|de frente para a parede
tuck|com pernas recolhidas
nordic|nórdico
dragon|dragão
low hold|com carga sustentada embaixo
single leg out|com uma perna estendida
side to side|de um lado para o outro
bent arm|com braços flexionados
straight body|com corpo estendido
bent body|com corpo flexionado
grip|com pegada
dead|a partir do chão
toe balance|em equilíbrio na ponta dos pés
bent|com flexão
russian|russo
turkish|turco
archer|arqueiro
isometric split squat|em afundo isométrico
glute bridge isometric|em ponte de glúteos isométrica
knee|de joelho
feet|com os pés
skater|do patinador
body|do corpo
90 90|em posição 90/90
high catch|com recepção alta
press|com pressão
bodyweight|com o peso do corpo
stability ball|com bola suíça
medicine ball|com bola medicinal
slam ball|com bola de impacto
wall ball|com bola de parede
single arm|com um braço
double kettlebell|com dois kettlebells
double dumbbell|com dois halteres
double clubbell|com duas clavas
single leg|em uma perna
dumbbell|com halter
dummbell|com halter
barbell|com barra
ez bar|com barra W
trap bar|com barra hexagonal
bar|na barra
kettlebell|com kettlebell
ring|nas argolas
parallette|nas miniparalelas
suspension|em suspensão
cable|na polia
heavy sandbag|com saco de areia pesado
sandbag|com saco de areia
bulgarian bag|com saco búlgaro
landmine|com barra ancorada
battle rope|com corda naval
battle|com corda naval
climbing rope|na corda de escalada
rope|com corda
macebell|com maça longa
indian club|com maça indiana
clubbell|com clava
ab wheel|com roda abdominal
wheel|com roda
weight plate|com anilha
plate|com anilha
resistance band|com elástico
miniband|com minifaixa
superband|com superelástico
slider|com disco deslizante
tire|com pneu
sled|com trenó
alternating|em alternância
feet elevated|com pés elevados
foot elevated|com pé elevado
hanging|em suspensão
hover|em suspensão baixa
v|em V
pass|com passagem
kneeling|de joelhos
half kneeling|com um joelho no chão
tall kneeling|de joelhos com tronco ereto
seated|em posição sentada
oblique|oblíquo
lateral|lateral
crush grip|com pegada de compressão
otis|Otis
side|lateral
reach|com alcance
standing|em pé
eccentric|com ênfase na descida
ipsilateral|do mesmo lado
contralateral|do lado oposto
copenhagen|Copenhague
elbow|no cotovelo
chin|queixo
shoulder|de ombro
double|duplo
cuban|cubano
half|parcial
90 degrees|a 90 graus
reverse grip|com pegada supinada
reverse|inverso
high to low|de cima para baixo
low to high|de baixo para cima
high|alto
low|baixo
bottoms up|com a base para cima
overhead|acima da cabeça
staggered stance|com pés desencontrados
front rack|à frente dos ombros
back rack|com carga atrás dos ombros
on bench|no banco
on wall|na parede
wall facing|de frente para a parede
wall|na parede
suitcase|com carga ao lado do corpo
hollow body|em canoa
inverted|invertido
supine|de barriga para cima
prone|de barriga para baixo
bicycle|bicicleta
butterfly|borboleta
pike|em V invertido
wide grip|com pegada aberta
wide|aberto
isometric|isométrico
lying|deitado
ankle|no tornozelo
hip|de quadril
bench|no banco
foot|de pé
thigh|na coxa
3 way|em três direções
guillotine|guilhotina
straight bar|com barra reta
straight arm|com braços estendidos
straight leg|com pernas estendidas
straight|reto
spider|aranha
tricep|de tríceps
diamond|diamante
chest|de peito
assisted|com assistência
pendlay|Pendlay
incline bench|no banco inclinado
decline bench|no banco declinado
incline|inclinado
decline|declinado
bent over|com tronco inclinado
bent knee|com joelho flexionado
meadows|Meadows
close grip|com pegada fechada
close|fechado
shotgun|estilo espingarda
w|em W
gorilla|gorila
horn|pelas alças
tall|em posição alta
y|em Y
floor|no chão
seesaw|em alternância de lados
devil|estilo devil press
lu|Lu
rolling|com rolamento
bulgarian|búlgaro
rotational|com rotação
ballistic|balístico
outer|externo
heart shaped|em forma de coração
side flag|em bandeira lateral
inner|interno
hang|a partir da suspensão
torch|com carga em tocha
conventional|convencional
sumo|sumô
slide|deslizante
hand|com a mão
split|em tesoura
walking|em caminhada
goblet|em taça
resisted|com resistência
hamstring|de posteriores da coxa
candlestick|em vela
block|sobre blocos
box|na caixa
back|atrás
deficit|em déficit
halting|com parada
power|em potência
internal|interna
external|externa
stiff legged|com pernas estendidas
step|com passo
forward|à frente
monster|monstro
quadruped|em quatro apoios
zombie|com braços à frente
hack|hack
zercher|Zercher
mid|intermediário
curtsy|cruzado
knee over toe|com joelho à frente do pé
toe|na ponta do pé
cyclist|estilo ciclista
pallof|Pallof
sledge hammer|com marreta
straddle|com pernas afastadas
turned out|com rotação para fora
advanced|avançado
lay|em posição deitada
full|com amplitude completa
lower|inferior
outward|para fora
inward|para dentro
support|em apoio
offset|com carga assimétrica
loaded beast|em quatro apoios com recuo
gravity boots|com botas de inversão
tibialis|do tibial
inside|para dentro
outside|para fora
strict|sem impulso
freestanding|sem apoio
strap|com alça
german|alemã
tactical|tático
stalder|Stalder
two finger|com dois dedos
sots|Sots
waiter|estilo garçom
wrist|de punho
start stop|com partida e parada
plyometric|pliométrico
renegade|renegado
switch|com troca
atomic|atômico
tap|com toque
dive bomber|mergulho
scapular|escapular
shin|de canela
shift|com deslocamento
360|360 graus
pivot|com pivô
pause|com pausa
wrists|nos punhos
10 to 2|das dez às duas horas
barbarian|bárbaro
gamma|gama
order|em guarda vertical
pseudo planche|em pseudo-planche
bear hug|abraçado ao peito
sissy|sissy
horse|em base de cavaleiro
parallel|paralelo
toes|dedos dos pés
bull|estilo chicote
fingertip|na ponta dos dedos
supported|com apoio
gironda|Gironda
sternum|ao esterno
asynchronous|assíncrono
pelican|pelicano
arnold|Arnold
zottman|Zottman
drag|com arrasto
broad|em distância
in and out|com abertura e fechamento
park|Park
duck|de pato
top down|de cima para baixo
hawaiian|havaiano
aztec|asteca
false grip|com pegada falsa
crescent|em meia-lua
chaos|com instabilidade
kang|Kang
powell|Powell
bayesian|bayesiano
commando|comando
climbing|de escalada
legless|sem usar as pernas
j hook|com trava em J
s wrap|com trava em S
shrimp|camarão
extended range|com amplitude ampliada
`)
  const modifiers = [...qualifiers, ...movements.map(([en, pt]) => [en, pt.toLocaleLowerCase('pt-BR')])].sort((a,b) => b[0].length - a[0].length)
  function translatePart(key) {
    const movement = movements.find(([word]) => key === word || key.endsWith(' ' + word))
    if (!movement) return null
    let prefix = key.slice(0, key.length - movement[0].length).trim()
    const details = []
    while (prefix) {
      const match = modifiers.find(([word]) => prefix === word || prefix.startsWith(word + ' '))
      if (!match) return null
      details.push(match[1])
      prefix = prefix.slice(match[0].length).trim()
    }
    // Place the movement first, then its variations and equipment.
    return [movement[1], ...details.reverse()].join(' · ')
      .replace(/ · (com |em |no |na |nos |nas |de |do |da |sobre |a partir |à |acima |ao )/g, ' $1')
      .replace(/com (halter|kettlebell) com um braço/g, 'com $1 em uma mão')
      .replace(/passagem da bola com bola suíça/g, 'passagem da bola suíça')
  }
  const specificNames = new Map(glossary(`
bodyweight glute bridge isometric with alternating single leg extension|Ponte de glúteos isométrica com extensão alternada das pernas
bodyweight squat to bench|Agachamento até o banco com o peso do corpo
bodyweight candlestick roll up tuck jump|Rolamento de vela seguido de salto com joelhos ao peito
ring handstand lower to back lever|Descida da parada de mãos para a alavanca dorsal nas argolas
bodyweight loaded beast to alternating kick through|Da posição quadrúpede recuada à passagem alternada da perna por baixo do corpo
double kettlebell front rack 90/90 hip shift to alternating overhead press|Troca de quadril em 90/90 com dois kettlebells nos ombros seguida de desenvolvimento alternado
ring hanging knees to wrists|Elevação dos joelhos até os punhos em suspensão nas argolas
macebell 10 to 2|Balanço da maça das dez às duas horas
single arm clubbell cross body swipe|Balanço diagonal com clava e um braço
alternating single arm macebell 10 to 2|Balanço da maça das dez às duas horas alternando os braços
heavy sandbag over the shoulder|Lançamento do saco de areia pesado por cima do ombro
heavy sandbag alternating over the shoulder|Lançamento do saco de areia pesado alternando os ombros
kettlebell goblet horse stance squat|Agachamento em base de cavaleiro com kettlebell junto ao peito
bar hanging knees to wrists|Elevação dos joelhos até os punhos em suspensão na barra
double kettlebell l sit lift over|Elevação das pernas em L por cima de dois kettlebells
stability ball t's y's i's|Elevação dos braços em T, Y e I sobre a bola suíça
alternating double dumbbell cross body hammer curl|Rosca martelo cruzada alternada com dois halteres
tire jump through|Salto para dentro e para fora do pneu
tire alternating toe taps around the world|Toques alternados com as pontas dos pés ao redor do pneu
tire lateral jump through|Salto lateral para dentro e para fora do pneu
tire leg press|Empurrada de pneu com as pernas
bodyweight copenhagen plank with leg lift|Prancha de Copenhague com elevação da perna
bodyweight frog reverse hyperextension|Hiperextensão reversa em posição de rã com o peso do corpo
stability ball frog reverse hyperextension|Hiperextensão reversa em posição de rã sobre a bola suíça
single arm dumbbell cross body hammer curl|Rosca martelo cruzada unilateral com halter
clubbell hammer swing|Balanço de martelo com clava
single arm clubbell hammer swing|Balanço de martelo unilateral com clava
double clubbell hammer swing|Balanço de martelo com duas clavas
`))
  function namePT(name) {
    const specific = specificNames.get(name.trim().toLowerCase())
    if (specific) return specific
    const key = name.toLowerCase().replace(/[-/()]/g, ' ').replace(/\s+/g, ' ').trim()
    const parts = key.split(/ (to|with|and) /)
    const simple = translatePart(key)
    if (simple) return simple
    if (parts.length > 1) {
      const translated = parts.map((part,i) => i % 2 ? ({to:'seguido de',with:'com',and:'e'})[part] : translatePart(part))
      if (translated.every(Boolean)) return translated.join(' ')
    }
    return name
  }
  globalThis.GymHomeNamePT = namePT
})()
