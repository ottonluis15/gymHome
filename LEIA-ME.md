# GymHome

Aplicativo local para montar fichas, escolher dias de treino, registrar sessões e transferir o perfil usando um arquivo JSON. Não há conta, servidor de dados ou dependências baixadas durante o uso.

## Windows 10 e 11

Abra `GymHome-Windows.exe`. O executável é portátil e abre uma janela do Edge ou Chrome com um perfil de navegador dedicado. O aplicativo funciona offline desde a primeira abertura. O perfil fica no armazenamento local do navegador usado pelo executável.

## Android e iPhone

A pasta `gymhome-app` contém a versão instalável pelo navegador (PWA). Publique **o conteúdo inteiro da pasta** em uma hospedagem estática com HTTPS, mantendo a estrutura dos arquivos. Abra o endereço publicado pelo menos uma vez com internet.

- **Android** — no Chrome, abra o menu e escolha **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone** — no Safari, toque em **Compartilhar**, escolha **Adicionar à Tela de Início** e ative **Abrir como App da Web** se essa opção aparecer.
- No aplicativo, abra **Perfil** e aguarde a indicação **Pronto para abrir sem internet** antes de desconectar. A opção de instalação some na janela já instalada.

A mesma versão PWA também pode ser instalada pelo Edge ou Chrome no Windows. O executável portátil e a versão via HTTPS guardam perfis separados, pois usam endereços diferentes. Use o backup para migrar entre eles.

## Transferir o perfil

1. No aparelho de origem, abra **Perfil → Exportar arquivo**.
2. Transfira o arquivo `GymHome-perfil-AAAA-MM-DD.json` ao aparelho de destino.
3. No destino, escolha **Perfil → Importar arquivo**, selecione o JSON e confirme.

O arquivo inclui o nome, as fichas com seus dias e exercícios e as sessões concluídas. A importação substitui o perfil do destino após confirmação. Se limpar os dados do navegador para o aplicativo, o backup permite recuperar o perfil.

## Código

Para compilar o executável para Windows, rode `powershell -File .\gymhome-desktop\Empacotar.ps1` na raiz do projeto. O script usa o compilador do .NET Framework incluso no Windows 10 e 11.

`gymhome-app` contém HTML, CSS, JavaScript, os ícones, o manifesto e o service worker. Não há etapa de build para publicar a PWA. Para atualizar os arquivos do app offline em uma nova versão, incremente o identificador do cache em `sw.js`.
