# Pulse Impact — v76

Abra `index.html` para iniciar o jogo, como nas versões anteriores. Extraia o ZIP completo antes de abrir. A v73 refaz a transformação: duas asas se abrem e revelam o rosto; o cetro gira e evolui. A segunda fase tem frequência ofensiva programada aproximadamente 3× maior que a primeira.

## Onde encontrar cada sistema

| Parte | Código | Imagens e animações |
|---|---|---|
| Serafim — primeira forma | `scripts/serafim/first-form.js` | `art/serafim/base/` |
| Serafim — segunda forma | `scripts/serafim/ascended.js` | `art/serafim/revealed/` (corpo/arma), `art/serafim/ascended/` (drones) |
| Transformação do Serafim | `scripts/serafim/revealed.js` | `art/serafim/revealed/` |
| Drones da primeira forma | `scripts/serafim/first-form.js` e `scripts/game.js` | `art/serafim/drones/` |
| Abertura / embarque (launch) | `scripts/cinematics/launch.js` | `art/cinematics/launch/` |
| Mortes da nave | `scripts/player/death.js` | `art/player/deaths/` |
| Nave e tiros do jogador | `scripts/game.js` | `art/player/` |
| Meia-lua, Fortaleza, Centopeia | `scripts/game.js` | `art/enemies/`, em subpastas por inimigo |
| Cenário e asteroides | `scripts/game.js` | `art/backgrounds/` e `art/environment/` |
| HUD e seletor de fases | `scripts/ui/` | — |
| Menu e fonte | `scripts/game.js` e `styles/game.css` | `art/menu/` |

## Demais pastas

- `audio/music/`: música do set.
- `audio/sfx/`: sons separados entre jogador e inimigos.
- `styles/game.css`: estilos extraídos do HTML.
- `scripts/game.js`: lógica principal, carregamento dos assets e desenho do jogo.
- `scripts/bootstrap.js`: inicialização do menu, mantendo a ordem original de carregamento.
- `previews/deaths.html`: prévia isolada das mortes, com caminhos relativos ajustados.
- `docs/`: histórico e registros de validação.

Os caminhos de imagens e sons nos scripts são relativos a `index.html`. As imagens do CSS são relativas a `styles/game.css`. A prévia das mortes usa a raiz do jogo como base. Não mova apenas um arquivo isolado sem ajustar suas referências.

## Transformação e testes

Consulte `docs/validation-v73.md` para tempos, frequência ofensiva, sprites, âncoras e verificações. O modo de vida infinita continua ativo. Os atalhos no seletor de fases foram atualizados.

## Visual v74
Rosto mais assustador aplicado à abertura das asas e às poses de combate: feições cadavéricas, órbitas escuras, pupilas brancas e boca aberta. Mesmos recortes de 4×2 quadros, alpha preservado. Scripts de combate e animação idênticos à v73; frequência ofensiva 3× mantida.

## Comunicação v75

Conversa de 01:11 a 01:50 com retrato original do piloto, frequência e painel de sinal desconhecido. Para conferir sem jogar, abra `previews/codec.html`. Os novos atalhos estão no seletor de fases do jogo. Detalhes e verificações em `docs/codec-v75.md`.

## Menu v76

Botões Iniciar, Controles e Áudio presentes no HTML desde a abertura. Inicialização em `scripts/ui/menu-entry.js`. O jogo carrega o arquivo gerado `scripts/runtime.js`, reunindo os componentes na ordem de `scripts/runtime-sources.json`. Os arquivos separados continuam como fontes editáveis. Ao alterar um componente, execute `node tools/build-runtime.cjs`. O Codec e as prévias estão preservados. Extraia este ZIP em uma pasta nova para usar a versão completa.
