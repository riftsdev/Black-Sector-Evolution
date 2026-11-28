# Relatório de testes

## Original

Antes das alterações, o HTML enviado abriu no Chromium com as duas dependências originais da versão r128 fornecidas localmente para o teste. A partida inicializou oito combatentes, 289 volumes de colisão e 3.377 células navegáveis conectadas. Os modelos rifle, smg e holo carregaram. Um disparo reduziu o carregador de 30 para 29 e a recarga iniciou. Nenhuma exceção JavaScript foi registrada nesse percurso.

## Evolution

| Teste | Resultado observado |
| --- | --- |
| Entrada offline | O HTML abriu diretamente do disco. No perfil de toque de 844 × 390, a seleção de Cinza abriu a prévia com esqueleto, iniciou a partida e preservou quatro membros por equipe. |
| Combate e HUD | Disparo consumiu munição, recarga repôs o carregador, a granada explodiu e produziu partículas. O FPS persistente, o viewmodel e as seis miras renderizaram. O editor permitiu arrastar o controle de disparo. A posição e o operador sobreviveram ao recarregamento. |
| Mapas | A troca passou pelos quatro mapas em uma única sessão. A busca A* encontrou trajeto entre as extremidades. Industrial teve 289 colisores e 3.377 células conectadas, cidade 195 e 3.500, base 163 e 3.401, floresta 235 e 3.475. A passagem pela porta do galpão foi exercitada com o telhado presente. |
| Modos | Todos contra todos permitiu eliminar um integrante da mesma facção visual. Dominação capturou uma zona e pontuou. Treino manteve o relógio livre e os alvos passivos. Eliminação original iniciou após as trocas de mapa. |
| Cliente online | Duas páginas Chromium independentes entraram pela interface em uma sala local, receberam equipes opostas e sincronizaram posição. Nenhuma exceção de página na suíte de navegador. |
| Protocolo online | Oito clientes WebSocket simultâneos ocuparam quatro vagas por equipe. A nona conexão recebeu sala cheia. Uma segunda sala ficou isolada. Movimento, disparo e granada chegaram a outro cliente. A desconexão liberou a vaga. |
| Regras no servidor | Em teste controlado, o servidor aplicou dano, pontuou a eliminação, restaurou o personagem após o prazo e bloqueou o disparo através da torre. |
| Modelos | Os oito arquivos GLB reabriram no Blender 4.3.2. Cada um apresentou uma armadura com 14 ossos e sete ações. |
| Controle | Eixos, mira e disparo passaram com entradas sintéticas no mapeamento padrão. O teste físico de Bluetooth continua pendente. |

## Publicação e rede externa

O serviço gratuito black-sector-evolution.onrender.com respondeu ao endpoint de saúde por HTTPS e entregou o HTML e um ZIP íntegro. A suíte de protocolo foi repetida contra o endereço público, com oito conexões WebSocket independentes pela internet. Foram confirmados quatro lugares por equipe, recusa do nono cliente, isolamento de salas, transmissão de movimento, disparo, explosão da granada e reutilização da vaga após a saída. O teste usou clientes automatizados fora do servidor. A sessão com oito jogadores humanos e diferentes operadoras segue pendente.

## Medição gráfica

Em Chromium headless com SwiftShader, Setor 07, oito combatentes, viewport de 844 × 390 e qualidade baixa, uma coleta de 120 intervalos de quadro registrou média de 46,5 FPS, mediana de 16,7 ms e percentil 95 de 33,4 ms. Na amostra final, o renderizador indicava escala 0,60, 58 chamadas de desenho e 35.822 triângulos. Essa é uma medição por software no ambiente de desenvolvimento. O perfil de toque reproduz o tamanho da tela. O desempenho da GPU do iPhone 13 e a meta de 60 FPS ainda requerem medição no aparelho.

## Problemas encontrados e corrigidos

- O seletor de mira do original referenciava uma variável indisponível no evento de clique. O arsenal agora grava o índice selecionado.
- A colisão lateral considerava coberturas acima da cabeça. O teste passou a respeitar altura livre e degraus.
- O contador de FPS usava o tempo de simulação limitado. Agora usa o intervalo real dos quadros.
- Um indicador de dano interceptava o arraste no primeiro editor de HUD. O evento agora alcança o botão selecionado.
- Foram protegidos os eventos de toque ao abrir a pausa, as entradas fora de partida e a transição entre rodadas de partidas diferentes.

## Repetição

Execute python tests/rooms.py após instalar os requisitos do servidor. Para testes de navegador, instale playwright, execute python -m playwright install chromium e rode python tests/browser.py. BROWSER_BIN aceita o caminho de um Chromium compatível. BS_TEST_URL permite apontar o teste do protocolo para um servidor publicado. A suíte usa códigos de sala exclusivos.
