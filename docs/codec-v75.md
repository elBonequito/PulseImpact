# Comunicação — v75

A conversa ocorre de 01:11 a 01:50. As quatro falas, a ordem e os tempos foram preservados. 15:33 é a duração total indicada no set.

Interface própria inspirada na composição de comunicadores Codec: retrato original à esquerda; frequência ficcional 147.33 MHz, onda de atividade e TX/RX no centro; somente interferência e “IMAGEM INDISPONÍVEL” à direita. O desconhecido não possui imagem, rosto, silhueta ou identidade carregada. Capacete e respirador do piloto continuam fechados; o mesmo asset do menu é recortado no desenho, com respiração sutil e varredura no visor. A animação não expõe o rosto nem simula boca descoberta.

A nave continua controlável. A música e os sons originais foram preservados, sem dublagem. O som de conexão existente é reutilizado. Entrada e saída visuais duram parte do primeiro e do último segundo, sem alterar o intervalo ou as legendas. O painel ocupa a metade inferior da tela sem capturar entradas de mouse ou teclado.

## Arquivos

- scripts/dialogue/radio-data.js: tempos e falas originais.
- scripts/ui/codec.js: interface, animação e interferência calculadas pelo tempo da música.
- art/menu/menu-pilot.png: imagem original reutilizada, preservada byte a byte.
- previews/codec.html: prévia independente com reprodução, pausa e controle de tempo, sem música.

## Atalhos

01:11 conexão; 01:12 piloto; 01:22 sinal desconhecido; 01:34 piloto; 01:40 aviso final; 01:49,4 encerramento. As legendas são reconstruídas a partir do tempo absoluto, inclusive após voltar na timeline ou desenhar um quadro pausado.

## Verificações

Oito testes passaram: texto e tempos originais; falantes e limites de conexão; asset do piloto idêntico; desconhecido sem imagem; estado repetível ao pausar/retroceder; renderização sem alterar nave/música/partida; atalhos ordenados; movimento da nave durante a comunicação. Todos os arquivos de mídia da v74 foram preservados. Foram renderizados oito quadros em Canvas, incluindo os dois falantes e os limites de entrada/saída. O navegador não pôde ser iniciado neste ambiente; a conferência visual foi feita nas renderizações Canvas.
