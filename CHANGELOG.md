# Changelog

As versões seguem o versionamento semântico e a organização do Keep a Changelog.

## Atualizações desde 2.0.0

- Nomes em português para os 3.242 exercícios da planilha. A atualização preserva fichas, vídeos, nomes personalizados e histórico.
- Filtros combináveis de nível, tipo e região do corpo na biblioteca e no seletor de exercícios do treino.
- Biblioteca ampliada com 52 exercícios de calistenia. Perfis existentes recebem os novos cadastros uma única vez.

## [2.0.0] - 2026-11-29

### Adicionado

- Biblioteca editável com 70 exercícios, pesquisa sem acentos e filtros combináveis.
- Seletor múltiplo, criação durante a edição e reordenação de exercícios.
- Tela de sessão com progresso por série, cronômetro para isometria, descanso ajustável, retomada e alertas.
- Tutorial offline, testes Node e opção -HtmlOnly no empacotador.

### Alterado

- O modelo v2 separa cadastro e prescrição. Itens repetidos são permitidos para conservar sequências antigas com doses diferentes. O descanso pertence à ficha.
- O histórico guarda uma cópia de cada exercício realizado. sets registra as séries planejadas e setsDone registra as concluídas. durationSeconds registra a duração de cada série cronometrada concluída.
- A PWA usa o cache v2. O empacotador incorpora os scripts na ordem declarada no HTML.

### Corrigido

- A busca preserva foco e cursor. Abrir o seletor ou o cadastro mantém os valores do rascunho.
- O prazo absoluto do cronômetro permite reconciliar uma série e seu descanso após suspensão da aba.

### Removido

- O diálogo de conclusão por exercício foi substituído pela tela de séries. O README absorve a documentação anterior.

**Migração.** Backups v1 continuam compatíveis. A chave v1 permanece disponível após a criação da v2. Exercícios migrados começam por repetições, com categorias em branco. O catálogo inicial complementa os nomes ausentes. Exclusões posteriores não são repostas ao abrir um perfil v2. A exclusão confirmada de um cadastro também remove as fichas que ficariam vazias.

## [1.0.0] - 2026-11-22

### Adicionado

- Fichas semanais com exercícios embutidos, sessões marcadas por exercício, histórico, perfil local e backup JSON. PWA offline e lançador portátil para Windows.