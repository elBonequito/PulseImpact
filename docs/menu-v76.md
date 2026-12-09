# Menu inicial — v76

Na v75, menuOptions era vazio no HTML e os botões só eram criados pelo último script. A v76 inclui Iniciar, Controles e Áudio diretamente no HTML, aplica a classe visual de menu inicial desde a abertura e conecta uma entrada de menu independente. Se um arquivo falhar, a tela apresenta uma mensagem em vez de deixar a navegação vazia.

Os componentes continuam separados para edição, mas um runtime gerado carrega o código completo em ordem e usa uma referência com versão para evitar cache antigo. A prévia Codec continua usando seus componentes separados. Um gerador Node acompanha o projeto em tools/build-runtime.cjs.

Dez testes passaram em ambiente Canvas com DOM simulado: botões presentes no HTML; criação e ações de Controles, Áudio, retorno ao menu e pausa; diálogo/timing originais; falantes; imagem original do piloto; desconhecido sem imagem; retorno pela timeline; renderização sem alterar a partida; atalhos; nave controlável. O navegador não estava instalado neste ambiente, portanto não foi possível validar com uma sessão real de navegador.
