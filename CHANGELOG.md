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

## [v0.1.0] - 2026-12-17
### Base Jogável Inicial
- **Estrutura inicial** em HTML5 Canvas + ES Modules + servidor local (`server.mjs`).
- **Menu Principal**, **Opções**, **Conquistas** e **Controles/Créditos** com navegação por teclado, mouse e gamepad.
- **Mapa de Mundos** estilo *New Super Mario Bros. U* (4 fases interconectadas com avatar do Bruno caminhando pelas rotas e Modo Teste para desbloquear todas).
- **Gameplay** com física fixa de 60 Hz (`jump_tuner.py`), coyote time, jump buffer, altura variável, soco flutuante e planador estilo Rayman.
- **4 Fases Jogáveis** (`1-1 Planície das Ruínas`, `1-2 Cachoeira Dourada`, `1-3 Ponte dos Ventos`, `1-★ Castelo da Relíquia` com o chefe Rei Cogumelo).
- **HUD, Popup "Novo Poder! Estrela de Poder", Pause, Game Over e Tela de Vitória** + áudio procedural em Web Audio API + salvamento em `localStorage`.
- **Polimento pós-playtest #1**: ajuste da faixa de controles no menu, nascente do rio no mapa, altura do castelo ao fundo e posição da placa da fase 1-1.
