# Bruno no CodeVerso

Jogo de plataforma 2D estilo **Rayman** + **New Super Mario Bros. U**, desenvolvido em HTML5 Canvas e ES Modules puros (sem dependências de build).

## História
Bruno é um desenvolvedor de jogos que, em um dia comum, é sugado por uma falha misteriosa para dentro do **CodeVerso**. Transformado no protagonista de suas próprias criações, ele precisa atravessar **7 Mundos**, derrotar chefes corrompidos e reunir os **7 Fragmentos do Portal** para voltar para casa.

## Os 7 Mundos (42 Fases — 6 por Mundo)
Cada mundo possui seu próprio **Sub-Mapa navegável** com 6 fases longas em 6 atos (`X-1`, `X-2`, `X-T Torre Vertical`, `X-4`, `X-5` e `X-C Castelo do Chefe`):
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
- **Setas (`←` `→`) ou `A` / `D`:** mover Bruno (e caminhar nos mapas)
- **`Espaço`, `W` ou `↑`:** pular (altura variável) — segure no ar para **Planador Rayman**; encoste e pule na parede para **Wall Jump**
- **`S` ou `↓` no ar:** **Ground Pound** (esmaga caixas e inimigos abaixo)
- **`Z`, `X`, `J`, `Shift` ou Clique:** **Soco Flutuante Rayman** (+ **Bola de Energia** ao pegar Poção de Código!)
- **`P` ou `Esc`:** pausar / voltar entre mapas
- **`🔓 MODO TESTE`:** desbloqueia todos os 7 mundos e 42 fases instantaneamente para teste

## Histórico de Versões
Consulte o [CHANGELOG.md](./CHANGELOG.md) ou liste as tags salvas com `git tag -l -n3` (`v0.1.0` a `v0.5.0`).
