# BLACK SECTOR — EVOLUTION

[Jogar no Safari ou PC](https://black-sector-evolution.onrender.com/) · [Baixar ZIP editável](https://black-sector-evolution.onrender.com/downloads/BLACK-SECTOR-EVOLUTION.zip) · [Baixar HTML](https://black-sector-evolution.onrender.com/downloads/BLACK-SECTOR-EVOLUTION.html)

Jogo de tiro em primeira e terceira pessoa derivado do Black Sector original. Oito operadores disputam quatro arenas. O servidor permite mata-mata online em equipes de até quatro pessoas. O modo offline inclui bots, dominação, todos contra todos, treinamento e a eliminação por rodadas do original.

## Jogar no computador ou iPhone

No ZIP, abra **BLACK-SECTOR-EVOLUTION.html** em um navegador com WebGL para jogar offline. Motor, fontes, imagens, armas e áudio estão no próprio arquivo. Na prévia do app Arquivos do iPhone, prefira a versão web aberta no Safari para executar o jogo. Toque em **Entrar no lobby**, escolha arena e modo, depois **Iniciar partida**.

## Servidor e sala online

Requer Python 3.10 ou superior para o servidor. Para executar toda a suíte de testes, use Python 3.11 ou superior.

```sh
python -m pip install -r requirements.txt
python tools/build.py
python tools/package.py
python server/app.py
```

Abra **http://localhost:8080** no PC. Na mesma rede Wi-Fi, abra no iPhone o endereço do PC seguido de **:8080**. Entre em **Lobby → Sala online 4v4** nos dois aparelhos, use o mesmo código e toque em **Conectar à sala**. Ao abrir o jogo diretamente pelo servidor, o endereço da sala é preenchido automaticamente. No HTML baixado, o jogo sugere o servidor público da Evolution. O primeiro jogador aguarda o segundo. A sala aceita até oito pessoas.

A variável PORT define a porta. O arquivo render.yaml configura um serviço web Python gratuito no Render. O mesmo serviço entrega o jogo, o ZIP e o WebSocket. Os caminhos de download são /downloads/BLACK-SECTOR-EVOLUTION.zip e /downloads/BLACK-SECTOR-EVOLUTION.html.

## Controles

| Ação | Teclado e mouse | DualShock 4, mapeamento padrão |
| --- | --- | --- |
| Mover e olhar | WASD e mouse | Analógicos esquerdo e direito |
| Disparar e mirar | Botões esquerdo e direito | R2 e L2 |
| Correr e saltar | Shift e Espaço | L3 e X |
| Agachar e recarregar | C e R | Círculo e Quadrado |
| Alternar arma e ombro | 1 ou 2 e Q | Triângulo e R1 |
| Granada e alternar FPS/TPS | G e B | L1 e R3 |
| Placar e pausa | Tab e Esc | Share e Options |

No celular, use a metade esquerda para andar e a direita para girar a câmera. A seção Ajustes permite alterar sensibilidade, campo de visão, perfil gráfico, mira, contador de FPS e posição dos botões de toque.

## Editar e gerar

- **src/** contém terreno, navegação, partida, armas, ópticas, regras, efeitos e comunicação.
- **ui/** reúne telas, HUD, estilos, ícones e editor de controles.
- **assets/models/** inclui os GLBs do arsenal e oito operadores exportados. operators.js define o rig, o equipamento e a malha usados pelo cliente.
- **assets/animations/** contém as poses procedurais. Os GLBs dos operadores também têm sete clipes para edição em ferramentas 3D.
- **assets/textures/** e **assets/audio/** contêm imagens, camuflagem, trilha, vozes e sintetizador.
- **server/** contém a simulação de sala e os colisores do mapa online. Ao alterar a geometria do Setor 07, atualize industrial.json a partir da lista bx gerada no cliente.
- **tools/** reúne a montagem do HTML, o empacotamento, a exportação dos rigs e o gerador do áudio. Rode tools/build.py após editar as fontes.
- **vendor/** contém as dependências locais e atribuições. A execução offline dispensa npm e serviços de terceiros.

[Funcionalidades e pendências](docs/IMPLEMENTACAO.md) · [Relatório de testes](docs/TESTES.md)
