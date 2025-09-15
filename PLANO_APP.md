## Estrutura do App React - Final Project

### Telas principais
- **Login** (`/login`): autenticação de usuário (aluno, professor, admin)
- **Cadastro** (`/cadastro`): criação de usuário/aluno
- **Trilha de Quizzes** (`/quizzes`): lista de quizzes disponíveis, barra de progresso, gamificação
- **Quiz em andamento** (`/quiz/:quizId`): responder perguntas, mostrar pontuação parcial, barra de progresso
- **Resultado do Quiz** (`/quiz/:quizId/resultado`): pontuação final, explicações, feedback gamificado
- **Quizzes Respondidos** (`/meus-quizzes`): histórico do aluno, quizzes salvos, quizzes respondidos
- **Admin/Professor** (`/admin`, `/professor`): gerenciamento de quizzes, perguntas e usuários (acesso restrito)

### Componentes principais
- Barra de progresso (progresso do quiz e progresso geral do usuário)
- Sistema de pontuação (pontuação total, parcial, ranking)
- Cards de quiz (tema hacker/gamificado)
- Header com navegação e status do usuário
- Tela de login/cadastro estilizada

### Hooks/Serviços
- useAuth: autenticação e contexto do usuário
- useApi: conexão com backend usando baseURL de variável de ambiente
- useQuiz: lógica de quizzes, respostas, progresso

### Temas/Estilo
- styled-components para customização
- Paleta de cores neon/escuro, fontes monoespaçadas, efeitos hacker
- Elementos gamificados: XP, conquistas, feedback visual

### Rotas protegidas
- Rotas que exigem autenticação e/ou perfil específico (aluno, professor, admin)

### Observações
- Todas as rotas do backend estão cobertas nas telas acima
- Pontuação e progresso são calculados conforme descrito no swagger
- Se faltar algum endpoint para ranking global ou detalhamento de respostas, será avisado