# Ficha BL

Fichas, classes e campanhas para o sistema de futebol, com painel do mestre.

## Como o site é montado

- `src/` tem o HTML, o CSS e o JavaScript separados. `sh build.sh` junta tudo em `index.html`. O Netlify só serve os arquivos, sem build.
- `data.js` (e `data.json` de reserva) têm as **classes oficiais** e saem de `node tools/classes.js`, que lê `classes/*.txt`. Não edite à mão: rode o script de novo.
- `config.js` tem a URL do Supabase e a chave **publicável**. Ela é pública por natureza; quem protege os dados é o RLS do `supabase.sql`. A chave secreta e a `service_role` **nunca** entram no repositório.
- Sem `config.js` preenchido, o site funciona só com o navegador (localStorage).
- Biblioteca de terceiros, com a licença ao lado: `supabase.js` (MIT).

## Classes

Cada classe tem número, emoji, imagem, bônus em atributos, bônus em perícias, uma passiva e as habilidades. No Discord (v1) são a passiva e 2 habilidades; o editor aceita até 4 (e mais) para os despertares.

- **Oficiais:** um arquivo por classe em `classes/`, com o texto do Discord colado do jeito que está no canal (post da classe + tópico de habilidades). A imagem vai em `classes/img/` com o mesmo nome (`56-gladiador.txt` → `56-gladiador.jpg`). As 56 classes do canal #classes já estão importadas. Depois: `node tools/classes.js` e `sh build.sh`.
- **Da campanha:** o mestre cria e edita na aba **Classes** (botão *Criar classe* ou *Colar do Discord*). Ficam no Supabase, na campanha, e os jogadores que entraram pelo convite veem.
- **Minhas:** sem login, as classes criadas ficam só neste navegador.
- A ficha guarda uma **cópia** da classe escolhida. Se a classe for editada depois, a ficha avisa e oferece “usar a versão nova”.

## Regras do Discord que o site aplica (canal #sistema)

- **Criação:** todo atributo começa em +1 e o jogador distribui 3 pontos (Selvagem: +3 pela passiva). A ficha conta os pontos usados.
- **Dados do atributo:** 1–3 pontos = 1 dado, 4–7 = 2, 8–11 = 3, 12–15 = 4… O campo “Dado” fica vazio = automático; escreva nele para trocar (ex.: +1d de uma passiva).
- **Ego:** Extremo 3#d20+3 · Alto 2#d20+3 · Médio 1d20+3 · Baixo 1d20.
- **Fôlego:** inicial 1d20 (mínimo 12). Pode ficar **negativo**: o site mostra a faixa de exaustão/lesão (−2 a 0, −5 a −3, −8 a −6, −12 a −9, −13 ou menos). Gol = +5, intervalo = enche.

## Regras em aberto (e o que o site faz)

1. **Salto** existe em Físico e em Agilidade. Um bônus de classe em “Salto” soma nos dois e o site avisa.
2. **Teste (resolvido):** rola os d20 do atributo, fica com o maior e soma a perícia. O bônus do atributo só serve para contar os dados (#sistema › Atributos e Perícias › Evolução dos Atributos).
3. **Bônus com escolha** (“+3 em Precisão, Equilíbrio ou Posicionamento”): a ficha mostra “Escolhas da classe” e só soma depois que o jogador escolhe.
4. **Perícias novas da classe** (Malícia do Diabrete, Predação do Predador, Finalização do Cyborg) aparecem num grupo “Da classe”.
5. **Bônus “???”** (Camaleão, Coringa, Comandante) ficam de fora até o mestre preencher.
6. **Passiva:** linhas `+3 em Cabeceio` (e `+3 em X e +3 em Y`) somam sozinhas (dá para desligar na ficha). Linhas com escolha e habilidades ativas não somam: são situacionais.
7. **Custo “10/12 FOL”:** cada número vira um botão (“Usar −10”, “Usar −12”). Custo “X+2” não vira botão: use o campo Gastar.

## Aba Jogo (escudo do jogador)

Consulta rápida durante a partida: Fôlego grande com os botões de gastar e recuperar, as habilidades da classe com um botão por custo (tocar no nome abre o efeito) e cada perícia com a rolagem pronta (`2d20+7`). Usa os mesmos cálculos da Ficha e não edita nada além do Fôlego. Perícias “Da classe” mostram só o bônus, porque não têm atributo definido. A exaustão aparece como aviso e não é descontada das rolagens.

## Escudo do mestre

Na aba **Campanhas**, o mestre vê as fichas da campanha ao vivo (atualiza a cada 10 s): Fôlego com barra, últimas habilidades usadas, Ego, Despertar, atributos e perícias. Embaixo, a **Partida**: placar, rodada e adversários/NPCs com Fôlego próprio. Placar e adversários ficam no navegador do mestre.

## Passo a passo do Supabase (uma vez)

1. Crie um projeto no Supabase.
2. SQL Editor → cole todo o `supabase.sql` → **Run** (de novo a cada atualização que mexer no banco).
3. Authentication → Providers → **Google** ligado.
4. Authentication → URL Configuration: Site URL = endereço do Netlify; Redirect URLs = `<endereço>/**`.
5. Project Settings → API: copie a URL e a chave **publishable** para `config.js`.

## O que o RLS garante

- Cada pessoa lê, cria, edita e apaga só as próprias fichas.
- O mestre **lê** as fichas ligadas à campanha dele, mas não edita nem apaga. Pode tirar uma ficha da campanha.
- Quem tem o link de convite descobre só o nome e as classes da campanha (`campanha_info`).
- Visitante sem login não tem acesso a nada.

## Testes antes de cada push

Rodados num Chrome sem interface (Playwright): todas as abas sem erro no console; o Gladiador dá Físico +4, Finalização +3 e Cabeceio +6 (classe + passiva) com base 1/0; Salto +3 nos dois; colar o texto do Discord cria a classe com passiva e habilidades; a ficha sobrevive a recarregar a página; “Copiar no formato do Discord” sai no mesmo modelo do canal.

## Temas visuais

Todas as cores, fontes, raios e sombras são variáveis CSS em `:root` (`src/css/00-base.css`). Cada tema é um bloco `[data-tema="nome"]` em `src/css/05-temas.css` que só redefine essas variáveis. O tema é aplicado no `<head>` antes de pintar (sem piscar) e salvo em `localStorage` (`bl-tema`). Botão **Tema** no topo abre o seletor. Fontes: só Google Fonts (OFL). Texturas e ornamentos são SVG/gradientes próprios.

| Tema | Clima | Paleta principal | Fontes (título / texto / números) |
|---|---|---|---|
| Arena (escuro, padrão) | noite de estádio, cortes diagonais | #05070d · #0d1422 · #1f6fe6 · #00c2ff · #eef3ff | Anton / Archivo / JetBrains Mono |
| Gramado | tarde de treino, grama listrada e cal | #e9f0e3 · #ffffff · #1b6a39 · #0b6a42 · #10241a | Oswald / Source Sans 3 / IBM Plex Mono |
| Álbum | figurinha antiga, retícula, papel creme | #f2e8d0 · #fffaf0 · #b3261e · #1d4f7a · #2a1c12 | Alfa Slab One / Bitter / Courier Prime |
| Mangá | página de quadrinho, linhas de velocidade | #f3f3f1 · #ffffff · #c8102e · #ffd400 · #111111 | Bangers / Nunito Sans / Space Mono |

Contraste: todos os pares de texto passam WCAG AA (4,5:1) e bordas de campo 3:1. Com `prefers-reduced-motion`, animações e transições são desligadas.
Novo tema: copie um bloco em `05-temas.css`, adicione a entrada em `BL_TEMAS` no `src/00-head.html` e rode `sh build.sh`.

## Estatísticas (carta, overall e gráfico)

Na aba Ficha, a seção **Estatísticas** mostra a carta do jogador (OVR, perna, retrato com tratamento de mangá, nome em faixa) e um radar de 6 pontas com os stats da carta: VEL, CHU, PAS, DRI, DEF, FIS. Nota de 1 a 99 e letra (S 90+, A 80+, B 70+, C 60+, D 50+, E abaixo). "Como cada número é calculado" abre a tabela com a conta de cada stat.
- Teste de perícia = maior dos N d20 do atributo (1 dado a cada 4 pontos) + perícia.
- Cada stat junta perícias com peso:
  - VEL: Corrida 60%, Reflexo 25%, Furtividade 15%.
  - CHU: Chute 60%, Cabeceio 20%, Precisão 20%.
  - PAS: Passe 60%, Visão de Jogo 20%, Precisão 20%.
  - DRI: Drible 60%, Domínio 25%, Equilíbrio 15%.
  - DEF: Roubo 30%, Interceptação 30%, Carrinho 15%, Reflexo 15%, Posicionamento 10%.
  - FIS: Força 35%, Investida 35%, Salto 15%, Equilíbrio 15%.
- Apoio (+3): antes do teste principal o jogador pode tentar uma perícia de apoio (ex.: Visão de Jogo antes de Roubo de Bola). Conta a chance de passar DT 15 (DT 20 para Visão → Corrida) × 3, pegando o melhor apoio.
- Habilidades numa partida de 3h: o Fôlego da partida é o máximo × 2 (o intervalo enche de novo). Toda habilidade é usada pelo menos 1 vez; o Fôlego que sobra vira usos extras. O bônus "+N em X" conta proporcional a usos ÷ 5 testes por partida. Linhas condicionais ("Se…", "Caso…", "Após…") valem metade; "ou" divide o bônus entre as opções; "+Nd" vira o ganho de rolar mais dados.
- Nota = 40 + 3,5 × (valor − 10,5). OVR = média entre a média dos 6 stats e a média dos 3 melhores.
- Não entram na conta: textos especiais que não seguem "+N em perícia" (ex.: "25% da Corrida no Chute"), posição e tipo de chute/passe.

Balanceamento das 56 classes: todas dão exatamente +9 em atributos e +21 em perícias, então o total é igual. A diferença está na distribuição: Velocidade aparece em quase todas, Técnica em muitas, e **Controle não recebe bônus de nenhuma classe** (só as perícias dele). Controle não tem stat próprio na carta.

## Torneio (área do mestre)

Aba **Torneio**. Salva na campanha selecionada (coluna `campanhas.torneio`, só o mestre lê e escreve) ou, sem login, neste navegador. Times com nome, cor e jogadores (fichas da campanha ou NPCs). Fases com os formatos das seleções do anime:
- **Pontos corridos**: todos contra todos, 3/1/0, desempate por vitórias, saldo e gols pró. Os N primeiros avançam e, se marcado, o artilheiro de cada time eliminado também.
- **Rouba-jogador**: quem vence escolhe um jogador do perdedor. O time que chega ao tamanho-alvo se classifica; abaixo do mínimo, cai.
- **Desafio individual**: meta de gols por jogador.
- **Mata-mata**: partidas avulsas, quem vence passa.
Cada partida encerrada gera um **cartão de resultado** (PNG 1080×1080 com as cores dos times, placar, pontos, gols e assistências com BL) para baixar. O ranking soma BL por gol (300), por assistência (150) e por vitória (0), todos configuráveis.

## Posição, tipo de chute e tipo de passe

Na Ficha, a seção **Posição e especialidades** tem três escolhas com os textos do Discord (#sistema › Posições, Finalizações, Passes). O texto escolhido fica destacado e a ficha guarda uma cópia dele. **Os bônus não somam sozinhos**: o jogador lança na ficha. Em "Criar ou apagar um tipo" o mestre cria posições e variações novas na campanha (coluna `campanhas.tipos`, todos os jogadores da campanha veem) ou só no navegador. Os textos oficiais estão em `src/js/08b-tipos.js`.
