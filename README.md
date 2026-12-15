# Fichas — Sistema de Futebol

Site estático (HTML + CSS + JS puro) para gerenciar **fichas**, **campanhas** e **classes**.

## Publicar no Netlify
1. No Netlify: **Add new site → Import an existing project → GitHub** e escolha este repositório.
2. Build command: *(vazio)* · Publish directory: `.`
3. Deploy. Cada push na `main` publica de novo.

## Como os dados ficam salvos
- Tudo fica no **navegador** (localStorage). Outro navegador/PC não vê as mesmas fichas.
- Use **⬇ Backup** para baixar um `.json` e **⬆ Restaurar** para carregar em outro lugar.

## Importar classes do Discord
Aba **Classes → 📋 Importar do Discord**: cole o post da classe (CLASSE / ATRIBUTOS / PERÍCIAS)
e o texto do tópico de habilidades (`v1- PASSIVA [NOME]:` e `v1- HABILIDADE [CUSTO]:`).
O site separa os bônus, a passiva e as habilidades. Se a classe já existir, ela é substituída.
