# Trabalho Prático II: Autenticação, Contexto e Rotas Protegidas

**Aluna:** Adriana Raubach

**Vídeo:** _(colar o link aqui)_

Aplicativo Expo (React Native) com cadastro, login e rotas que dependem de quem está logado, e um servidor Express com os dados em memória. Este trabalho parte do projeto da Aula 6.

## Como executar

São necessários dois terminais, ambos abertos na raiz do projeto.

```bash
# terminal 1: servidor (porta 3000)
cd server
npm install
npm start
```

```bash
# terminal 2: app
npm install
npx expo start
```

Depois, `w` abre no navegador, `a` no Android e `i` no iOS. No celular físico, o aparelho precisa estar na mesma rede Wi-Fi do computador.

O app procura o servidor na porta 3000 do computador que roda o Expo. Para usar outro endereço:

```bash
EXPO_PUBLIC_API_URL=http://192.168.0.10:3001 npx expo start
```

Para ver melhor a tela de espera, suba o servidor com mais atraso: `ATRASO=2000 npm start`.

## Contas de teste

| E-mail | Senha | Papel | Link Moderação | Link Administração |
| --- | --- | --- | --- | --- |
| `ana@ifrs.edu.br` | `123456` | `usuario` | não | não |
| `moderador@ifrs.edu.br` | `mod123` | `moderador` | sim | não |
| `admin@ifrs.edu.br` | `admin123` | `admin` | sim | sim |

As contas são recriadas sempre que o servidor sobe. Contas cadastradas, anotações novas e sessões se perdem quando ele é reiniciado.

## Requisitos

### 4.1 Sessão expirada (401)

O tratamento do 401 fica centralizado no hook `useTratarErro`, em `src/hooks/use-tratar-erro.ts`. No `catch`, cada tela entrega o erro a ele. Se for um `ApiError` com status 401, o hook chama `sair('expirada')` e devolve `null`. Qualquer outro erro, inclusive o 403, volta como mensagem para a tela mostrar, sem deslogar.

Em `src/contexts/auth-context.tsx`, `sair` recebe o motivo da saída. Com `'expirada'`, ele não chama o logout do servidor, que já não reconhece o token, e preenche `aviso` com "Sua sessão expirou. Entre novamente.". Na saída voluntária, `aviso` fica `null`. Como `usuario` passa a ser `null`, o `Stack.Protected` do layout raiz leva ao login sem navegação explícita.

O hook é usado em `anotacoes/index.tsx`, `anotacoes/[id].tsx`, `admin.tsx`, `moderacao.tsx` e `perfil.tsx`. O login e o cadastro não o usam, porque no login o 401 significa "e-mail ou senha incorretos". O aviso é exibido em `login.tsx` pelo componente `src/components/aviso.tsx`.

### 4.2 Estado `carregando` no contexto

`entrar` e `cadastrar`, em `auth-context.tsx`, ligam `carregando` antes da requisição e o desligam no `finally`. Enquanto ele é verdadeiro, o layout raiz (`src/app/_layout.tsx`) mostra o componente `src/components/tela-de-espera.tsx`. As telas `login.tsx` e `cadastro.tsx` deixaram de ter o estado local `enviando`.

**Como o erro do login é preservado?** A tela de espera é desenhada por cima do `Stack`, com `StyleSheet.absoluteFill`, e não no lugar dele. Assim, o login continua montado embaixo e mantém o e-mail, a senha e o erro no estado local. Se a espera substituísse o `Stack`, o login seria desmontado e voltaria vazio. Como `entrar` não tem `catch`, o erro sobe até a tela de login, que mostra a mensagem quando a espera some.

### 4.3 Detalhes da anotação: `/anotacoes/[id]`

No servidor, `GET /anotacoes/:id` (`server/index.js`) passa pelo middleware `autenticado`, que responde 401 sem token válido. A função `buscarAnotacao` (`server/banco.js`) devolve `null` tanto para uma anotação que não existe quanto para a de outra pessoa. Nos dois casos a resposta é o mesmo 404, para não revelar que a anotação existe.

No app, `anotacoes.tsx` passou a ser `anotacoes/index.tsx`, e `anotacoes/[id].tsx` é a tela nova. `src/components/anotacao-item.tsx` virou um `Pressable`, e o toque abre a rota passando só o `id`. A tela busca a anotação com `api.buscarAnotacao` (`src/services/api.ts`) e trata carregando, erro (incluindo o 404) e sucesso. O texto e a data formatada são exibidos por `src/components/anotacao-detalhe.tsx`. As telas novas foram registradas em `src/app/(app)/_layout.tsx`.

**Por que a rota fica dentro de `(app)`?** Porque o grupo `(app)` só existe quando há usuário logado: o layout raiz o envolve em `<Stack.Protected guard={logado}>`, e toda rota criada dentro dele herda essa proteção.

**E se fosse criada fora dele?** A rota ficaria acessível sem login, por exemplo abrindo a URL direto. Os dados continuariam seguros, porque o servidor responderia 401, mas a pessoa veria uma tela que não deveria existir para ela. Além disso, no logout ou na sessão expirada, essa tela não seria removida pelo guard. Seria preciso protegê-la separadamente.

### 4.4 Papel `moderador`

No servidor, o middleware `somenteAdmin` deu lugar a `somentePapeis(...papeis)`, que responde 403 se o papel do usuário não estiver na lista. `GET /usuarios` usa `somentePapeis('admin')` e `GET /moderacao/anotacoes` usa `somentePapeis('admin', 'moderador')`. No app, a tela `/moderacao` é protegida por um `Stack.Protected` próprio, separado do de `/admin`, que continua exclusivo do admin.

Arquivos que mudaram para acrescentar o papel:

| Arquivo | Motivo |
| --- | --- |
| `server/banco.js` | conta de teste da moderadora e `listarTodasAnotacoes`, que inclui o nome do autor |
| `server/index.js` | middleware `somentePapeis` e rota `GET /moderacao/anotacoes` |
| `src/models/usuario.ts` | `'moderador'` no tipo `Papel` e o tipo `AnotacaoComAutor` |
| `src/services/api.ts` | função `listarTodasAnotacoes`, que chama a rota nova |
| `src/components/anotacao-moderacao-item.tsx` | item da lista com o autor (arquivo novo) |
| `src/app/(app)/moderacao.tsx` | tela de moderação (arquivo novo) |
| `src/app/(app)/_layout.tsx` | guard da tela, para moderador e admin |
| `src/app/(app)/index.tsx` | link no início, visível só para esses papéis |
| `src/app/(auth)/login.tsx` | botão de atalho para a conta da moderadora |

O item da moderação não é clicável porque `GET /anotacoes/:id` responde 404 para anotações de outra pessoa, inclusive para o moderador.

### 4.5 Sessão que sobrevive ao reload

`src/services/armazenamento.ts` lê, grava e apaga o token no AsyncStorage. Só o token é salvo, porque os dados do usuário vêm atualizados do servidor. `entrar` e `cadastrar` gravam o token, e `sair` o apaga, tanto no logout quanto na saída por 401.

Ao abrir o app, a função `restaurar` do `AuthProvider` lê o token salvo e o confere com `GET /auth/me`:

| Situação | Resultado |
| --- | --- |
| Nenhum token salvo | login |
| Token válido | entra direto no início |
| 401 | apaga o token e mostra o login com o aviso de sessão expirada |
| Servidor fora do ar (status 0) | mantém o token e mostra o login com uma explicação |

O estado `restaurando` começa em `true`. Enquanto ele não muda, o layout raiz mostra a tela de espera no lugar do `Stack`. O login não pisca porque ainda não foi montado.

**Servidor fora do ar na abertura:** uma falha de conexão não prova que a sessão acabou, por isso o token não é apagado. O login aparece com a mensagem "Não foi possível conferir sua sessão. Ela continua salva: recarregue o app para tentar de novo.". Se o servidor voltar sem ter perdido a sessão (uma queda de rede, por exemplo), recarregar o app entra direto. Se ele foi reiniciado, a sessão se perdeu e o caso passa a ser o do 401.

### 4.6 Análise: funções recriadas a cada render

**Por que isso poderia ser um problema?** Quando o `value` de um contexto muda, todos os componentes que o leem com `useAuth()` renderizam de novo. O React compara o valor antigo com o novo por referência (`Object.is`). Como o `AuthProvider` cria novas funções e um novo objeto `value` a cada render, qualquer render dele avisa todos os leitores, mesmo que `usuario` e `token` sejam os mesmos.

**É um problema neste projeto?** Na prática, não. O `AuthProvider` fica no topo da árvore, e só renderiza quando um estado dele muda (`sessao`, `carregando`, `restaurando` ou `aviso`). Nesses casos o conteúdo do `value` mudou de verdade e os leitores precisam ser avisados. O estado dos formulários é local das telas, então digitar não passa pelo provider.

**E o `reactCompiler`?** Ele está ligado no `app.json` e poderia memorizar as funções e o `value` automaticamente. Porém, ele não otimiza o `AuthProvider`. Executado diretamente sobre o arquivo, o compilador informa que pulou o componente porque ainda não suporta o `finally` e o `try` sem `catch`, usados em `entrar`, `cadastrar` e `restaurar`:

```text
auth-context.tsx  AuthProvider  CompileError
  Handle TryStatement with a finalizer ('finally') clause
  Handle TryStatement without a catch clause
_layout.tsx       RotasDoApp    CompileSuccess
```

Isso não é um erro do app: o componente apenas roda sem a otimização. Portanto, o que evita o problema aqui é a posição do provider, e não o compilador.

**Evidência.** Com um `console.log` temporário na primeira linha de `AuthProvider` e outro em `RotasDoApp`, que lê o contexto, estes foram os renders na versão web, com o compilador ligado e desligado:

| Ação | `AuthProvider` | `RotasDoApp` | Com `reactCompiler: false` |
| --- | ---: | ---: | --- |
| Abrir o app sem sessão | 2 | 2 | igual |
| Digitar 15 letras no e-mail | 0 | 0 | igual |
| Entrar | 2 | 2 | igual |
| Navegar 5 vezes entre telas | 0 | 0 | igual |
| Sair | 1 | 1 | igual |

Cada render corresponde a uma mudança real de estado. Os dois ao entrar, por exemplo, são `carregando` ficando verdadeiro e, depois, a chegada da sessão junto com o fim da espera.

**Como resolver sem o React Compiler?** Com `useCallback` em `entrar`, `cadastrar` e `sair`, e `useMemo` no `value`:

```tsx
const sair = useCallback(async (motivo: 'voluntario' | 'expirada' = 'voluntario') => {
  // ...
}, [sessao]);

const value = useMemo(
  () => ({ usuario, token, carregando, restaurando, aviso, entrar, cadastrar, sair }),
  [usuario, token, carregando, restaurando, aviso, entrar, cadastrar, sair],
);
```

Só o `useMemo` não bastaria: as funções são dependências dele e, se fossem recriadas a cada render, o `value` também seria.

## Rotas do servidor

| Rota | Acesso | O que faz | Erros |
| --- | --- | --- | --- |
| `GET /` | livre | lista as rotas e as contas de teste | |
| `POST /auth/cadastro` | livre | cria a conta e devolve `{ token, usuario }` | 400, 409 |
| `POST /auth/login` | livre | confere e-mail e senha e devolve `{ token, usuario }` | 400, 401 |
| `GET /auth/me` | com token | devolve o usuário dono do token | 401 |
| `POST /auth/logout` | com token | invalida o token | 401 |
| `GET /anotacoes` | com token | lista as anotações do dono do token | 401 |
| `GET /anotacoes/:id` | com token | devolve uma anotação do dono do token | 401, 404 |
| `POST /anotacoes` | com token | cria uma anotação | 400, 401 |
| `GET /usuarios` | admin | lista todas as contas | 401, 403 |
| `GET /moderacao/anotacoes` | moderador e admin | lista as anotações de todos, com o autor | 401, 403 |

O token vai no cabeçalho `Authorization: Bearer <token>`.

## Screenshots

| Tela de espera | Detalhe de uma anotação |
| :---: | :---: |
| <img src="prints/tela-de-espera.jpeg" width="260" alt="Tela de espera com a mensagem Entrando"> | <img src="prints/detalhe-anotacao.jpeg" width="260" alt="Detalhe de uma anotação com texto e data de criação"> |

| Moderação | Sessão expirada |
| :---: | :---: |
| <img src="prints/moderacao.jpeg" width="260" alt="Tela de moderação com as anotações e seus autores"> | <img src="prints/sessao-expirada.jpeg" width="260" alt="Login com o aviso de sessão expirada"> |

| Erro preservado após a espera | Início da moderadora | Início do admin |
| :---: | :---: | :---: |
| <img src="prints/login-senha-incorreta.jpeg" width="220" alt="Login com e-mail preenchido e erro de senha incorreta"> | <img src="prints/inicio-moderadora.jpeg" width="220" alt="Início da moderadora com o link Moderação e sem Administração"> | <img src="prints/inicio-admin.jpeg" width="220" alt="Início do admin com os links Moderação e Administração"> |
