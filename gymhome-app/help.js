(() => {
  'use strict'

  const steps = [
    ['Encontre um exercício', 'Abra Exercícios. Pesquise pelo nome ou combine nível, tipo, região do corpo, grupo muscular e equipamento. Limpar filtros mostra a biblioteca completa.'],
    ['Cadastre seus movimentos', 'Em Criar exercício, informe o nome e escolha repetições ou tempo. Você também pode guardar observações.'],
    ['Monte sua ficha', 'Em Treinos, escolha Novo treino, dê um nome e marque os dias. Sem dia fixo, a ficha aparece todos os dias.'],
    ['Organize as séries', 'Use Buscar exercício para selecionar vários ou Criar exercício para cadastrar durante a edição. Ajuste séries, repetições ou segundos e carga. Use Subir e Descer para ordenar.'],
    ['Inicie a sessão', 'Escolha Iniciar treino. Marque cada série feita. Em exercícios por tempo, inicie a contagem da série e use Pausar ou Reiniciar quando precisar.'],
    ['Controle o descanso', 'O descanso começa ao terminar uma série. Você pode pausar, pular ou ajustar 15 segundos. O tempo padrão fica no editor da ficha.'],
    ['Consulte o histórico', 'Concluir treino salva as séries feitas, mesmo numa sessão parcial. Abra Histórico e expanda uma sessão para ver os detalhes.'],
    ['Leve o perfil com você', 'Em Perfil, exporte o JSON. No outro aparelho, importe o arquivo e confirme a substituição.']
  ]

  globalThis.GymHomeHelp = ui => ui.heading('GUIA DO GYMHOME', 'Treine no seu ritmo',
    'Monte sua ficha e acompanhe cada série, mesmo sem internet.', ui.button('Começar', 'go-workouts', 'play', 'button primary')) +
    '<section class="guide"><h2>Como funciona</h2><ol>' + steps.map(([title, content]) =>
      '<li><h3>' + title + '</h3><p>' + content + '</p></li>').join('') +
    '</ol></section><div class="settings"><section class="card setting">' + ui.icon('clock') +
    '<h2>Durante o treino</h2><p>O aplicativo guarda a série atual e os temporizadores. Se a página recarregar, a sessão pode ser retomada.</p></section>' +
    '<section class="card setting">' + ui.icon('shield') +
    '<h2>Privacidade</h2><p>Seus dados ficam neste aparelho. Você escolhe quando exportar seu perfil e com quem compartilhar o arquivo.</p></section></div>' +
    '<section class="card setting guide"><h2>Instalar o GymHome</h2><ul><li><strong>Windows</strong> — abra o GymHome.html offline ou use o executável gerado pelo empacotador.</li>' +
    '<li><strong>Android</strong> — abra o endereço HTTPS no Chrome e escolha Instalar app no menu.</li>' +
    '<li><strong>iPhone</strong> — abra o endereço no Safari e escolha Compartilhar e Adicionar à Tela de Início.</li></ul>' +
    '<p>Na PWA, abra o Perfil e aguarde a confirmação de que o app está pronto para uso offline.</p></section>' +
    '<section class="guide faq"><h2>Perguntas frequentes</h2><details><summary>Posso usar meu backup antigo?</summary>' +
    '<p>Sim. Ao importar um backup v1, os exercícios passam para a biblioteca e o histórico é preservado.</p></details>' +
    '<details><summary>O que acontece se eu cancelar uma sessão?</summary><p>O progresso daquela sessão é descartado após confirmação. Para registrar um treino parcial, escolha Concluir treino.</p></details>' +
    '<details><summary>Os dados passam automaticamente para outro aparelho?</summary><p>A transferência é manual pelo arquivo de backup do Perfil.</p></details></section>'
})()
