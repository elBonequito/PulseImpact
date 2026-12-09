# v73 — Rosto revelado e frequência ofensiva 3×

## Visual

A transformação usa o Serafim original, com seis asas: as duas que cobriam a cabeça se abrem e revelam o rosto. Corpo e escala de 256 px preservados. O rosto permanece descoberto nas oito poses de combate. Foram retiradas do pacote e do carregamento as spritesheets da antiga forma com asas adicionais.

`art/serafim/revealed/`: opening.png (oito poses de abertura), combat.png (oito poses de preparação, disparo e recuperação com rosto visível), arm-staff.png (quatro estados do braço e quatro estágios da arma), frames.json (recortes e âncoras).

O braço gira pelo ombro e o cetro gira ao redor da empunhadura. A transformação completa três voltas e interpola os três estágios da arma; a projeção da arma é encurtada durante o giro para limitar a passagem pelo corpo. A arma retorna suavemente à postura de combate. Desenho e emissão do raio compartilham a mesma âncora da joia.

## Tempos

- 03:30–04:00: transformação sem ataques, com levitação contínua.
- 04:00,39: Coroa de Penas.
- 04:06,79: Julgamento Duplo.
- 04:13,19: Relicários em Órbita.
- 04:19,59: Pulso da Ascensão.
- 04:25,99: combinações progressivas.
- 05:04: fim do Serafim.

A primeira exposição a cada padrão é programada separadamente; projéteis já lançados terminam suas trajetórias. O rosto fica visível durante todos os padrões. Cenário e drones continuam invertidos, com uma única inversão nos drones e tiros. Serafim sem inversão.

## Medida de dificuldade

A primeira fase emite 33 salvas de penas, 11 raios e 79 disparos de drones em 35 s: 123 eventos, 3,514/s. A programação da segunda fase tem 675 eventos nos 64 s: 10,547/s. Razão de frequência: 3,001×. Uma salva de penas, um raio, um disparo de drone ou um pulso contam como um evento cada. As duas fases são medidas sem destruição de drones; destruí-los cancela seus próximos disparos.

Os slots de ataque caíram de 12,8 s na v72 para 6,4 s, com subdivisões da batida. Depois dos quatro padrões iniciais, entram ataques de apoio. Penas: 300 px/s, comparadas a 275 px/s na primeira fase; drones: 225 px/s, comparados a 205 px/s. Dano não foi multiplicado; vida infinita de testes mantida. A relação 3× mede frequência ofensiva programada, não uma medida objetiva da dificuldade percebida.

## Validação

Dez verificações automatizadas passaram: transformação e fim sem ataques; escala e posição contínuas; contagem e introduções separadas; empunhadura e final do giro contínuos; trava da mira e raio na joia; drones destruídos com três acertos; aberturas dos pulsos; avaliações repetidas sem duplicações e limpeza ao retroceder; vida infinita; varredura da segunda fase a 60 Hz (máximo de 95 objetos ofensivos simultâneos no cenário testado).

A simulação de rotas em grade de 20 px com passos de 0,1 s e velocidade de 200 px/s encontrou caminhos durante toda a fase, inclusive nas combinações. Ela usa uma mira registrada contra um ponto fixo e não garante esquiva para qualquer trajetória do jogador. O balanceamento final precisa de uma partida real.

Abertura do jogo e nove quadros de transformação/combate foram renderizados em Canvas, com assets carregados e inversão composta. O navegador não pôde ser executado neste ambiente. Os resultados estão em docs/validation/v73-tests.json e v73-escape.json.
