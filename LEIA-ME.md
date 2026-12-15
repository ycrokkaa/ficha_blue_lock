# Ficha BL

Fichas, classes e campanhas para o sistema de futebol, com painel do mestre.

## Como o site é montado

- `src/` tem o HTML, o CSS e o JavaScript separados. `sh build.sh` junta tudo em `index.html`. O Netlify só serve os arquivos, sem build.
- `data.js` (e `data.json` de reserva) têm as **classes oficiais** e saem de `node tools/classes.js`, que lê `classes/*.txt`. Não edite à mão: rode o script de novo.
- `config.js` tem a URL do Supabase e a chave **publicável**. Ela é pública por natureza; quem protege os dados é o RLS do `supabase.sql`. A chave secreta e a `service_role` **nunca** entram no repositório.
- Sem `config.js` preenchido, o site funciona só com o navegador (localStorage).
- Biblioteca de terceiros, com a licença ao lado: `supabase.js` (MIT).

## Classes

Cada classe tem número, emoji, imagem, bônus em atributos, bônus em perícias, uma passiva e as habilidades (4 no padrão, mas dá para pôr mais).

- **Oficiais:** um arquivo por classe em `classes/`, com o texto do Discord colado do jeito que está no canal (post da classe + tópico de habilidades). A imagem vai em `classes/img/` com o mesmo nome (`gladiador.txt` → `gladiador.jpg`). Depois: `node tools/classes.js` e `sh build.sh`.
- **Da campanha:** o mestre cria e edita na aba **Classes** (botão *Criar classe* ou *Colar do Discord*). Ficam no Supabase, na campanha, e os jogadores que entraram pelo convite veem.
- **Minhas:** sem login, as classes criadas ficam só neste navegador.
- A ficha guarda uma **cópia** da classe escolhida. Se a classe for editada depois, a ficha avisa e oferece “usar a versão nova”.

## Regras que a ficha original não fecha (e o que o site faz)

1. **Salto** existe em Físico e em Agilidade. Um bônus de classe em “Salto” soma nos dois e o site avisa.
2. **Perícia não soma o atributo.** O total da perícia é base + classe (+ passiva). Se a mesa somar o atributo, é só mudar `calc` em `src/js/03-calculos.js`.
3. **Passiva:** linhas no formato `+3 em Cabeceio` somam sozinhas (dá para desligar na ficha). Linhas com escolha (`+5 em Força ou Investida`) e habilidades ativas não somam: são situacionais.
4. **Custo “10/12 FOL”:** cada número do custo vira um botão (“Usar −10”, “Usar −12”), porque a ficha não diz quando vale cada um. O botão desconta o Fôlego, recusa se não houver o bastante e registra o uso; o escudo do mestre mostra os últimos usos de cada jogador.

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
