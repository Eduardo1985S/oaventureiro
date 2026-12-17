# Bruno no CodeVerso

Jogo de plataforma 2D estilo **Rayman** + **New Super Mario Bros. U**, desenvolvido em HTML5 Canvas e ES Modules puros (sem dependências de build).

## História
Bruno é um desenvolvedor de jogos que, em um dia comum, é sugado por uma falha misteriosa para dentro do **CodeVerso**. Transformado no protagonista de suas próprias criações, ele precisa atravessar **7 Mundos**, derrotar chefes corrompidos e reunir os **7 Fragmentos do Portal** para voltar para casa.

## Os 7 Mundos
1. **Bosque do Protótipo** — Chefe: *Mascote Beta*
2. **Vale dos Sprites** — Chefe: *Pintor Pixel*
3. **Fábrica do Código** — Chefe: *Compilador 3000*
4. **Deserto dos Bugs** — Chefe: *Rei Bugado*
5. **Baía dos Dados** — Chefe: *Kraken Buffer*
6. **Nuvens da Rede** — Chefe: *Falcão Firewall*
7. **Núcleo do Sistema** — Chefe Final: *Corrompida*

## Como rodar localmente
```bash
node server.mjs
```
Depois abra `http://127.0.0.1:4173` no navegador.

> Também funciona diretamente via **GitHub Pages** (basta publicar a branch `main` na pasta raiz `/`).

## Controles
- **Setas (`←` `→`) ou `A` / `D`:** mover Bruno (e caminhar entre as ilhas no Mapa-Múndi)
- **`Espaço`, `W` ou `↑`:** pular (altura variável) — segure no ar durante a queda para usar o **Planador estilo Rayman**
- **`Z`, `X`, `J`, `Shift` ou Clique:** **Soco Flutuante Rayman**
- **`P` ou `Esc`:** pausar / voltar
- **`🔓 MODO TESTE` (no Mapa-Múndi):** desbloqueia todos os 7 mundos instantaneamente para teste

## Histórico de Versões
Consulte o [CHANGELOG.md](./CHANGELOG.md) ou liste as tags salvas com `git tag -l -n3` (`v0.1.0` a `v0.4.0`).
