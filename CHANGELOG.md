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
