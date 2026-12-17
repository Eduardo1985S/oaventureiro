# Changelog — Bruno, o Aventureiro

Histórico de versões do projeto com pontos de restauração via Git para voltar facilmente a qualquer versão anterior.

## Como voltar para uma versão anterior

No terminal, dentro da pasta do projeto (`bruno-o-aventureiro`):

```powershell
# Ver todas as versões salvas
git tag -l -n3

# Voltar para a versão v0.1.0 (cria uma branch segura a partir dela)
git checkout -b voltar-v0.1.0 v0.1.0

# Ou restaurar os arquivos para uma tag específica (descartando mudanças não salvas)
git reset --hard v0.1.0
```

---

## [v0.5.0] - 2026-12-17
### Estrutura Completa Estilo New Super Mario Bros. Wii (42 Fases Longas + Sub-Mapas + Novas Mecânicas)
- **Mapa em 2 Níveis (7 Mundos × 6 Fases = 42 Fases Jogáveis):**
  - **Nível 1 (Mapa-Múndi):** 7 ilhas temáticas conectadas mostrando o progresso `X/6` fases por mundo e os 7 Fragmentos do Portal.
  - **Nível 2 (Sub-Mapa de cada Mundo):** ao entrar em qualquer mundo, abre o mapa interno navegável com **6 fases distintas** (`X-1`, `X-2`, `X-T Torre Vertical`, `X-4`, `X-5`, `X-C Castelo do Chefe`), com Bruno caminhando visivelmente pelas rotas pontilhadas entre fases!
- **Fases ~2,5× Mais Longas em 6 Atos (~9.500–10.000 px horizontais + Torres Verticais de 2.640 px):**
  - **Ato 1:** Introdução segura → **Ato 2:** Mecânica exclusiva da fase → **Ato 3:** Escalada + 1º Cristal de Dados → **Ato 4:** Checkpoint intermediário + Área Secreta aérea + 2º Cristal de Dados → **Ato 5:** Clímax (Blocos Bugados, Esteiras, Barras de Fogo, Estrela de Poder) + 3º Cristal de Dados → **Ato 6:** Escadaria clássica do Mario até a Bandeira ou Arena do Chefe!
  - **Torres Verticais reais (`X-T`):** câmera 2D acompanhando X e Y durante uma escalada vertical de 4 telas até o Mini-Chefe no topo!
- **Novas Mecânicas de Gameplay:**
  - **Wall Slide & Wall Jump** em paredes de pedra/penhasco.
  - **Ground Pound (`S` ou `↓` no ar)** com onda de choque para esmagar caixas e inimigos.
  - **Poção de Código → Bola de Energia** (soco dispara projéteis energéticos azuis).
  - **Blocos Bugados que caem** após pisar (e regeneram), **Esteiras Transportadoras** e **Barras de Fogo/Laser giratórias**.
  - **3 Cristais de Dados** por fase (126 no total) + **Barra de Progresso** da fase no HUD marcando o Checkpoint.

## [v0.4.0] - 2026-12-17
### Bruno no CodeVerso — Sprites em Alta Definição (HD), Fundo Seamless e Mapa-Múndi de 7 Mundos
- **Bruno em Alta Definição (HD sem perda de qualidade):**
  - Nova spritesheet HD (`assets/bruno_hd_sprites.png` — **256×256 px por pose**, 7× mais nítida que os recortes de 36px da v0.3.0) recortada por chroma-key verde puro sem bordas ou halos.
  - Arte principal HD de 512×512 (`assets/bruno_menu_hd.png`) para o Menu Principal.
- **Fundo 100% Seamless (`assets/bg_meadow_seamless.jpg`):**
  - Panorama pintado especialmente para repetição horizontal contínua + emenda matemática por cosseno — rolagem infinita sem linha de corte e sem espelhamento.
- **Caminhada Visível no Mapa-Múndi (Bug corrigido!):**
  - Corrigido o bug do nó `0` (`travelTo === null`) e o teleporte pós-vitória: agora Bruno permanece **100% visível caminhando passo a passo** pelas rotas pontilhadas entre as ilhas com poeira, brilho dourado e passos audíveis (tanto ao clicar/mover com as setas quanto ao desbloquear o próximo mundo!).
- **Roteiro Completo — Bruno no CodeVerso (7 Mundos Jogáveis):**
  - Novo **Mapa-Múndi ilustrado de 7 ilhas** (`assets/world_map_codeverso.jpg`) com rastreador dos **7 Fragmentos do Portal**:
    1. **Mundo 1 — Bosque do Protótipo** (Chefe: *Mascote Beta*)
    2. **Mundo 2 — Vale dos Sprites** (Chefe: *Pintor Pixel*)
    3. **Mundo 3 — Fábrica do Código** (Chefe: *Compilador 3000*)
    4. **Mundo 4 — Deserto dos Bugs** (Chefe: *Rei Bugado*)
    5. **Mundo 5 — Baía dos Dados** (Chefe: *Kraken Buffer*)
    6. **Mundo 6 — Nuvens da Rede** (Chefe: *Falcão Firewall*)
    7. **Mundo 7 — Núcleo do Sistema** (Chefe Final: *Corrompida*)
  - Modal **📖 Roteiro e Controles** com a sinopse completa do CodeVerso e logo **BRUNO NO CODEVERSO**.

## [v0.3.0] - 2026-12-17
### Sprites Reais Extraídas + Cenários e Texturas Pintadas à Mão
- **Sprites reais do Bruno extraídas da nova spritesheet (`assets/bruno_sprites.png` + `assets/bruno_sprites.json`):**
  - 12 animações completas recortadas com transparência real (sem fundo roxo e sem halos): `idle` (7), `walk` (7), `run` (7), `jump` (5), `double_jump` (3), `fall` (5), `land` (5), `attack` (5), `air_attack` (5), `glide/giro` (7), `hurt` (3) e `victory` (7).
  - **Retrato real do Bruno no HUD (`assets/bruno_portrait.png`)** e **8 itens reais (`assets/items_sprites.png`)**: moeda, estrela de poder, cogumelos, coração, gema, poção e saco de tesouro.
- **Ilustrações e Texturas Pintadas em Alta Resolução:**
  - **Cenário de fundo pintado (`assets/bg_meadow.jpg`)** com paralaxe contínua espelhada, cachoeiras, ruínas e castelo ao horizonte.
  - **Mapa de Mundos ilustrado estilo New Super Mario Bros. U (`assets/world_map_bg.jpg`)** com ilha em 3/4, rio com nascente na montanha, cachoeira, arco de ruínas e castelo no planalto, alinhado às rotas interativas e ao sprite real do Bruno caminhando.
  - **Textura de rocha poligonal pintada (`assets/rock_tile.jpg`)** aplicada nos penhascos e ilhas flutuantes do jogo.
- **Cache-busting `?v=0.3.0`** no carregamento de scripts e assets + selo `v0.3.0` no menu.

## [v0.2.0] - 2026-12-17
### Sprites Mais Fiéis + Texturas Cartunescas Aprimoradas
- **Novo Atlas de Texturas (`src/textures.js`)** pré-renderizado em canvas offscreen (zero perda de FPS):
  - **Rochas facetadas poligonais** com chanfros iluminados, sombras violáceas, rachaduras e granulação natural nos penhascos e plataformas.
  - **Grama em camadas** com borda recortada pendente, sombra projetada na rocha, tufos de lâminas de grama, arbustos folhosos e árvores com casca texturizada.
  - **Caixas de madeira com estrela** com veios de madeira, tábuas internas, moldura rebaixada, pregos nos cantos e estrela dourada em alto-relevo.
  - **Blocos de pedra de castelo** chanfrados com fissuras e textura para a fase `1-★ Castelo da Relíquia`.
  - **Textura de grama pictórica** para a ilha do Mapa de Mundos + rochas facetadas na borda costeira.
- **Bruno mais fiel às sprite sheets (`src/brunoRenderer.js`)**:
  - Proporção compacta e estilizada (cabeça maior e redonda com brilho na careca, barba castanha cheia com cachos/ondas na base, bigode esculpido, nariz rosado e colete vermelho/dourado com fivela).
  - Luvas brancas maiores estilo Rayman com as **3 costuras clássicas** e botas de couro com dobra bege, costura lateral e solado robusto.
  - Efeitos fiéis da folha de sprites: **estrelas girando** no dano (`Dano`), **raios dourados** no punho erguido (`Vitória`) e **onda crescente dourada** no soco (`Ataque`).
- **Inimigos e cenário refinados (`src/gameplay.js`, `src/scenery.js`)**:
  - Inimigo cogumelo/goomba fiel à arte de gameplay (chapéu triangular arredondado com brilho, caule creme, sobrancelhas furiosas, presas brancas e linhas de alerta `!`).
  - Ponte de corda completa com postes de madeira, cordas trançadas, amarrações verticais e tábuas com pregos.
  - Arcos de ruínas com blocos de pedra detalhados, musgo e cipós pendentes.
  - Selo de versão `v0.2.0` no menu principal.

## [v0.1.0] - 2026-12-17
### Base Jogável Inicial
- **Estrutura inicial** em HTML5 Canvas + ES Modules + servidor local (`server.mjs`).
- **Menu Principal**, **Opções**, **Conquistas** e **Controles/Créditos** com navegação por teclado, mouse e gamepad.
- **Mapa de Mundos** estilo *New Super Mario Bros. U* (4 fases interconectadas com avatar do Bruno caminhando pelas rotas e Modo Teste para desbloquear todas).
- **Gameplay** com física fixa de 60 Hz (`jump_tuner.py`), coyote time, jump buffer, altura variável, soco flutuante e planador estilo Rayman.
- **4 Fases Jogáveis** (`1-1 Planície das Ruínas`, `1-2 Cachoeira Dourada`, `1-3 Ponte dos Ventos`, `1-★ Castelo da Relíquia` com o chefe Rei Cogumelo).
- **HUD, Popup "Novo Poder! Estrela de Poder", Pause, Game Over e Tela de Vitória** + áudio procedural em Web Audio API + salvamento em `localStorage`.
- **Polimento pós-playtest #1**: ajuste da faixa de controles no menu, nascente do rio no mapa, altura do castelo ao fundo e posição da placa da fase 1-1.
