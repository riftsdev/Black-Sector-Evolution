# Black Sector Evolution 1.0

## Base e alterações

A fonte recebida foi BLACK SECTOR(1).html. O Setor 07, a malha de navegação A*, as armas, os modelos de mira, o minimapa e os controles do jogo vieram dessa versão. O cliente agora reúne localmente o motor e os recursos que o original buscava na internet. O arquivo enviado pelo autor permanece separado.

| Sistema | Implementação desta versão |
| --- | --- |
| Arenas | Setor 07 mantém o industrial original. Vila Cinza tem mercado e quarteirões, Posto Ícaro tem hangares e alojamentos, Mata Fria tem bosque e estação de rádio. As quatro arenas compartilham a torre central e a escala do mapa. As estruturas, coberturas, rotas e colisores diferem entre elas. |
| Operadores | Oito modelos de produção própria, duas facções, 14 ossos por operador, uma malha de pele por personagem, atlas de camuflagem e pontos de empunhadura. Seleção com prévia 3D no lobby. As cópias GLB editáveis incluem sete clipes. O jogo anima o esqueleto por código para combinar movimento, recarga, disparo, agachamento, salto e queda. |
| Offline | Eliminação original em cinco rodadas, mata-mata até 30, todos contra todos até 15, dominação até 120 e treino livre com reposição de alvos. O modo Eliminação dá uma vida por rodada. Os outros modos usam reentrada. |
| Bots | Três dificuldades, campo de visão, linha de visão, A*, investigação da última posição, troca de informações entre aliados próximos, procura de cobertura sob fogo e deslocamento para as zonas na dominação. |
| Combate | TPS, FPS persistente, mira sobre o ombro, seis ópticas, cinco armas, recuo e cadência próprios, recarga animada, pistola, granadas com colisão, explosão e fumaça. Compensador reduz recuo e empunhadura reduz dispersão em movimento nas partidas offline. |
| Online | Servidor real de salas por código para até oito pessoas, duas equipes, movimentação remota interpolada, projéteis de granada sincronizados, relógio, reentrada e pontuação compartilhados. O servidor decide dano e eliminações e verifica cadência, munição e obstrução. A sala começa a contar tempo com duas pessoas. |
| Interface | Menu animado, lobby, operadores, arsenal, minimapa, bússola, indicadores de dano e acerto, placar individual, contador de FPS, sensibilidade geral e ADS. As posições dos botões de toque e as preferências são salvas por navegador. |
| Renderização | Materiais PBR procedurais do original, quatro níveis gráficos, sombras dinâmicas nos níveis alto e ultra, resolução adaptativa, geometria estática agrupada, objetos repetidos instanciados e LOD das árvores. A prévia do operador para de renderizar durante as partidas. |
| Áudio | Tema original Doca Fria, vento ambiente, chamadas de rádio em inglês, disparos sintetizados por arma, recarga, explosões e passos com variação de superfície. Os efeitos espaciais usam PannerNode. O navegador libera áudio após a primeira interação. |

## Pendências e limites conhecidos

- O conteúdo tem direção artística militar estilizada. Os operadores são modelos low-poly próprios. As mãos usam pontos de empunhadura e animações procedurais. Captura de movimento e IK específica para cada modelo de arma ficam para uma etapa posterior.
- A primeira modalidade online é mata-mata no Setor 07. Os outros mapas, modos e acessórios adicionais estão disponíveis offline. O servidor usa volumes simples de corpo e cabeça. A escopeta online usa uma aproximação de espalhamento por distância. O cliente offline calcula os impactos dos projéteis individualmente.
- Salas e placares ficam na memória de uma instância. Reiniciar o servidor encerra as salas. Ranking persistente, contas, retomada da mesma vaga por identidade e compensação avançada de latência ficam para outra versão.
- Validar FPS, temperatura, consumo de bateria e comportamento do áudio no Safari de um iPhone 13 físico. Validar o DualShock 4 pareado e uma partida de oito pessoas em redes distintas.
- A dominação usa três áreas de captura e os bots recebem ordens por zona. O balanceamento de rotas e tempos de partida precisa de sessões com jogadores.

## Ferramentas e procedência

Three.js r128 e GLTFLoader foram mantidos na versão da base. GLTFExporter gerou as cópias dos operadores. Blender 4.3.2 importou os oito GLBs para verificar armaduras e ações. Context7 foi consultado durante o desenvolvimento da hierarquia de ossos. GSAP anima as transições do menu e Lucide fornece os ícones. Python, NumPy, SciPy, FFmpeg e Flite produziram os arquivos sonoros. Web Audio gera os efeitos durante a execução. Playwright, Chromium, aiohttp e GitHub foram usados no teste, servidor e versionamento.

Os três modelos Tripo do arsenal e as duas imagens de fundo vieram do HTML fornecido. Os operadores, a música e os demais efeitos foram produzidos para a Evolution. Os arquivos de licença e créditos das bibliotecas e fontes estão em vendor. Blender Bridge informou que a conta precisava de assinatura. A validação dos modelos foi feita no Blender local.
