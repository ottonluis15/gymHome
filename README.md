# GymHome 2.0

Organize treinos e registre séries offline. O app é local, sem conta, serviços de dados ou dependências externas.

## Primeiros passos

1. Abra GymHome.html no Edge ou Chrome. Na primeira visita, o guia apresenta as telas. Para consultá-lo novamente, abra Ajuda ou Perfil.
2. Em Exercícios, pesquise entre os movimentos do GymHome e da planilha Functional Fitness por nome, nível, tipo, região do corpo, grupo muscular e equipamento. Edite um cadastro ou crie outro por repetições ou tempo.
3. Em Treinos, crie uma ficha, marque os dias e configure o descanso. Busque vários exercícios ou crie um dentro do editor. Ajuste ordem, carga, séries e repetições ou segundos.
4. Inicie a ficha e marque cada série realizada. Para exercícios por tempo, inicie o cronômetro. Ao terminar, a série é marcada e começa o descanso. Pause, pule ou ajuste o descanso em 15 segundos.
5. Concluir treino grava apenas as séries feitas. Consulte os detalhes em Histórico. Cancelar descarta o progresso após confirmação.

## Instalação e distribuição

No Windows 10 ou 11, o HTML da raiz funciona diretamente offline. Para gerar o executável portátil, rode na raiz:

    powershell -File .\gymhome-desktop\Empacotar.ps1

O script usa o compilador do .NET Framework, incorpora o HTML no lançador e gera o executável e o ZIP em dist-gymhome. O lançador abre Edge ou Chrome com um perfil de navegador dedicado. Para regenerar apenas o HTML, acrescente -HtmlOnly.

Para instalar a PWA, hospede todo o conteúdo de gymhome-app em HTTPS e abra o endereço uma vez com conexão. No Android, escolha Instalar app no menu do Chrome. No iPhone, use Compartilhar → Adicionar à Tela de Início no Safari. No Windows também é possível instalar pelo Edge ou Chrome. Em Perfil, aguarde a indicação de disponibilidade offline.

## Perfil, histórico e privacidade

Em Perfil, exporte o JSON, transfira o arquivo e importe no aparelho de destino. Confira as quantidades e confirme a substituição. A PWA, o arquivo local e o executável podem usar armazenamentos distintos. Limpar o armazenamento pode apagar os registros. O backup contém os dados em texto legível.

O envelope v2 contém app, version e profile. O perfil guarda name, exercises, workouts, history e onboardingSeen. Cada ficha referencia exercícios por exerciseId e guarda sua sequência, séries, carga e repetições ou duração. O descanso padrão é 60 segundos e pode ser alterado por ficha. Cada sessão histórica copia os dados do exercício e a quantidade de séries realizadas.

Na primeira abertura com dados v1, os exercícios antigos são agrupados por nome, sem distinção de caixa ou acentos. As prescrições individuais e os registros históricos são conservados. A nova chave gymhome.profile.v2 convive com a antiga v1. A importação de backup v1 aplica a mesma conversão. Excluir um exercício usado pede confirmação e informa quais fichas perderiam o último item.

A sessão em andamento usa gymhome.session.v1 e sobrevive à recarga. Ela não integra o backup do perfil. O navegador pode suspender sons, vibração e execução em segundo plano. Ao retornar, os tempos são recalculados pelos prazos salvos. Manter a tela acesa depende do suporte e da permissão do dispositivo.

## Estrutura e testes

- gymhome-app contém a PWA sem build. seed.js define a biblioteca inicial, profile.js valida e migra os dados, library.js contém busca e edição, session.js controla séries e tempos, help.js contém o tutorial e app.js integra navegação, histórico e armazenamento.
- gymhome-desktop contém Launcher.cs e Empacotar.ps1. GymHome.html é a versão portátil gerada.
- tests/profile.test.js cobre migração, importação, validação, integridade e temporizadores. Execute na raiz com Node:

    node --test tests/profile.test.js

## Planilha de exercícios

A biblioteca inclui as 3.242 linhas da Functional Fitness Exercise Database v2.9 (Jensen Van Diepen). Os nomes dos exercícios da planilha aparecem em português. O identificador continua vinculado à linha de origem para reconhecer o exercício ao importar a planilha novamente. Na atualização, nomes personalizados e registros do histórico são preservados. Em Exercícios, clique no nome para ver dificuldade, região, grupo muscular, equipamento e os vídeos disponíveis. A lista funciona offline. Miniaturas e links do YouTube usam internet ao abrir os detalhes.

Use **Exercícios → Importar planilha** para ler outro XLSX no mesmo formato e confirme a atualização. A leitura é local, identifica as sete colunas pelos títulos, inclusive em outra ordem, e extrai os destinos dos hiperlinks. A reimportação atualiza os itens correspondentes. Requer um navegador ou WebView atualizado com suporte à descompactação ZIP. A exportação de perfil inclui os dados dos exercícios e as referências de vídeo.