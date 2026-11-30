# Galaga Web

Aplicação web inspirada no clássico **Galaga** (Namco, 1981), desenvolvida como projeto das disciplinas **Análise e Projeto de Sistemas (APS)** e **Desenvolvimento Web 2 (DW2)** do curso Técnico Integrado em Informática para a Internet, UTFPR – Campus Campo Mourão.

- **Aplicação publicada:** `https://galaga-clone-gamma.vercel.app`
- **Repositório:** `https://github.com/GabrielThomeBaumann/ProjetoGalaga`
- **Quadro Trello:** `https://trello.com/b/MVuo1B7g/projetogalaga`

## Equipe

| Nome | GitHub |
| --- | --- |
| Hugo Silva Mazur | @hsmazur |
| Gabriel Thomé Baumann | @GabrielThomeBaumann |

## Sobre o jogo

Você controla uma nave na parte inferior da tela e precisa destruir as ondas de inimigos que entram em formação e depois mergulham para atacar. O jogo reproduz elementos do arcade original:

- **Inimigos:** abelhas (amarelas), borboletas (vermelhas) e Bosses Galaga (2 de vida). Algumas abelhas se transformam em três escorpiões durante o mergulho.
- **Tractor beam:** o Boss pode capturar uma nave. Abatê-lo em pleno ataque resgata a nave e libera a **nave dupla** (duas naves, dois tiros; a segunda funciona como vida extra).
- **Challenging Stage:** a cada 3 fases há uma fase especial sem tiros inimigos, com bônus por onda abatida e bônus de "perfect".
- **Dificuldades:** Fácil, Médio e Difícil, cada uma com **ranking próprio**.
- **Pontuação:** cada inimigo vale pontos diferentes (na formação ou em mergulho). Ao vencer, há bônus de tempo (até 3000 pontos, máximo até 90 s e zero a partir de 360 s) e de vidas (500 por vida restante).

### Como jogar

| Ação | Teclado | Celular / tablet |
| --- | --- | --- |
| Mover | `←` `→` ou `A` `D` | Botões ◀ ▶ na tela |
| Atirar | `Espaço` | Botão FIRE |
| Pausar | `Esc` | Botão II |
| Navegar nos menus | `↑` `↓` e `Enter` | Toque |

Você começa com 3 vidas. A partida termina em **vitória** (ao concluir a última fase da dificuldade: 6 fases no Fácil, 9 no Médio e no Difícil) ou **derrota** (game over, ao perder todas as vidas).

## Funcionalidades

### Requisitos de APS

- Tela inicial com menu (Start, Leaderboard, Conquistas, Login/Conta, Configurações) e apresentação do jogo.
- Núcleo do jogo completo, com pontuação, vidas e tempo.
- Estados: em andamento, pausa, vitória e derrota.
- Ranking com as melhores pontuações.
- Feedback visual (pontuação, recorde, vidas, tempo, fase atual e mensagens de fim de jogo e de registro no ranking).
- Reinício sem recarregar a página e botão para voltar ao menu.
- Layout responsivo, com controles de toque para dispositivos móveis.

### Funcionalidades extras

- Níveis de dificuldade selecionáveis (Fácil, Médio e Difícil).
- Efeitos sonoros com controle de volume (pode ser zerado para silenciar).
- Temas visuais claro e escuro.

### Requisitos de DW2

- **React** com componentes, props e composição.
- **React Router** para a navegação entre telas, com página de "não encontrado" (404).
- **Supabase Auth** para cadastro, login, logout e manutenção da sessão ao recarregar a página.
- **Supabase (PostgreSQL)** para persistir o recorde de cada jogador por dificuldade, com políticas de segurança (RLS).
- **Context API** para o estado de autenticação (`AuthContext`) e para a pontuação pendente (`PendingScoreContext`).
- **Formulários controlados** de cadastro e login com validação feita pelo **Zod**.

### Fluxo de autenticação e pontuação

1. Qualquer pessoa pode conhecer o jogo, jogar e consultar o ranking **sem conta**.
2. Para registrar a pontuação no ranking compartilhado é preciso estar autenticado.
3. Se a partida termina sem sessão, a pontuação fica **pendente apenas em memória** (Context API, sem `localStorage`) enquanto a pessoa segue para o login ou cadastro. Ao autenticar, ela é registrada automaticamente.
4. A pontuação é associada à conta e ao **nome de exibição** escolhido no cadastro. O e-mail nunca é exibido publicamente.
5. O recorde é a maior pontuação do jogador em cada dificuldade: uma pontuação menor não substitui o recorde, e uma maior o atualiza.
6. A página `/account` é a área protegida que demonstra a sessão e oferece logout.

> Observação: o **tema** e o **volume** são preferências de interface e ficam no `localStorage`. As **pontuações e o ranking** nunca usam armazenamento local.

## Rotas

| Rota | Descrição | Acesso |
| --- | --- | --- |
| `/` | Menu inicial e escolha de dificuldade | Público |
| `/game?difficulty=easy\|medium\|hard` | Jogo | Público |
| `/leaderboard` | Ranking das três dificuldades | Público |
| `/achievements` | Conquistas (em breve) | Público |
| `/settings` | Tema e volume | Público |
| `/login` | Login | Público |
| `/register` | Cadastro | Público |
| `/account` | Conta do jogador e logout | **Protegido** |
| `*` | Página 404 | Público |

## Tecnologias

- [React](https://react.dev/) e [Vite](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Supabase](https://supabase.com/) (Auth e PostgreSQL) via `@supabase/supabase-js`
- [Zod](https://zod.dev/)
- CSS Modules
- Canvas 2D e Web Audio API para o jogo

## Como executar localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS recomendada) e npm
- Uma conta gratuita no [Supabase](https://supabase.com/)

### Instalação

```bash
git clone https://github.com/GabrielThomeBaumann/ProjetoGalaga
cd ProjetoGalaga
npm install
```

### Variáveis de ambiente

Copie o arquivo de exemplo e preencha com os dados do **seu** projeto Supabase:

```bash
cp .env.example .env.local
```

| Variável | Descrição |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto (Project Settings → API → Project URL) |
| `VITE_SUPABASE_ANON_KEY` | Chave pública `anon` (Project Settings → API → Project API keys) |

Exemplo de `.env.example` (sem credenciais reais):

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

> Use **somente** a chave `anon`. Nunca coloque a chave `service_role` ou qualquer segredo administrativo no código do navegador nem neste repositório. O arquivo `.env.local` não deve ser versionado.

### Preparando o Supabase (tabelas e políticas)

1. No painel do Supabase, abra **SQL Editor** → **New query**.
2. Copie o conteúdo de [`supabase/schema.sql`](supabase/schema.sql), cole no editor e execute (**Run**).
3. O script cria:
   - a tabela `scores`, com uma linha por jogador **e por dificuldade** (`user_id`, `display_name`, `difficulty`, `best_score`, `updated_at`), com restrição para o nome de exibição ter de 3 a 20 caracteres;
   - a função `submit_score(p_score, p_difficulty)`, que cria o registro do jogador ou atualiza o recorde **somente se** a nova pontuação for maior, sempre vinculada ao usuário autenticado (`auth.uid()`);
   - as políticas de **Row Level Security**: leitura pública do ranking (política "ranking publico") e gravação restrita ao dono do registro.
4. Em **Authentication → Providers → Email**, mantenha o login por e-mail e senha habilitado. Se a opção **Confirm email** estiver ligada, a pessoa precisa confirmar o e-mail antes do primeiro login (a aplicação já trata esse caso na tela de cadastro).
5. Em **Authentication → URL Configuration**, adicione `http://localhost:5173` e o endereço da aplicação publicada às URLs permitidas.

### Executando

```bash
npm run dev
```

Acesse `http://localhost:5173`.

### Outros comandos

```bash
npm run build     # gera a versão de produção em dist/
npm run preview   # serve localmente a versão de produção
npm run lint      # executa o ESLint
```

## Publicação

A aplicação foi publicada em: `https://galaga-clone-gamma.vercel.app`.

Para publicar em um serviço como Vercel ou Netlify:

1. Importe o repositório do GitHub.
2. Comando de build: `npm run build`; diretório de saída: `dist`.
3. Cadastre as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas configurações do serviço.
4. Configure o redirecionamento de todas as rotas para `index.html`, necessário porque o React Router usa `createBrowserRouter` (sem isso, atualizar a página em `/leaderboard`, por exemplo, retornaria 404).

## Estrutura do projeto

```
src/
├── assets/            Sprites e sons do jogo
├── components/        Componentes reutilizáveis (HUD, GameCanvas, FormField, AuthLayout, ProtectedRoute...)
├── contexts/          AuthContext e PendingScoreContext (Context API)
├── game/              Engine, coreografia, dificuldades, pontuação, sons e hook useGame
├── hooks/             useAfterAuth (passo final do login/cadastro)
├── pages/             Telas: Home, Game, Leaderboard, Login, Register, Account, Settings, Achievements, NotFound
├── services/          supabaseClient, authService e scoreService (acesso ao Supabase)
├── styles/            Estilos globais e compartilhados
├── theme/             Tema claro/escuro
├── validation/        Schemas Zod dos formulários
├── router.jsx         Definição das rotas
└── main.jsx           Ponto de entrada
supabase/
└── schema.sql         Tabelas, função e políticas de segurança
```

Todas as consultas e gravações ao Supabase ficam nos módulos de `src/services/`, separadas dos componentes de interface.

## Roteiro de demonstração

1. **Navegação e 404:** percorra menu, ranking, configurações, login e cadastro; acesse uma URL inexistente (ex.: `/qualquer-coisa`).
2. **Jogar sem conta:** inicie uma partida sem login; ao terminar, a aplicação oferece "Entrar" ou "Criar conta" e mantém a pontuação pendente em memória.
3. **Cadastro e registro:** crie uma conta (e-mail, senha e nome de exibição) e veja a pontuação pendente ser registrada e o ranking ser aberto.
4. **Persistência:** atualize a página e abra a aplicação em outro navegador; o recorde continua no ranking.
5. **Regra do recorde:** jogue uma partida com pontuação menor (o recorde não muda) e outra com pontuação maior (o recorde é atualizado).
6. **Estado compartilhado:** observe que o menu (Login/Conta), o ranking (destaque "você") e a área `/account` usam o mesmo estado de autenticação; faça logout.

## Documentação de APS

- Diagrama de Casos de Uso (com `<<include>>` e `<<extend>>`): `docs/`
- Protótipos de tela: `docs/prototipos/`
- Gerenciamento do projeto (Kanban): Trello (link no topo deste arquivo)

## Créditos

Galaga é uma marca da Bandai Namco. Este projeto tem finalidade exclusivamente acadêmica e não possui fins comerciais.