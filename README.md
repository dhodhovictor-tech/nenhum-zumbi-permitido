# Cidade Barricada

Os zumbis tomaram o mundo, mas a sua rua resiste. Defenda o portão, salve sobreviventes e transforme o refúgio numa cidade.

O jogo é um app web instalável (PWA): abre em tela cheia, tem ícone próprio na tela inicial e funciona sem internet depois da primeira abertura. O progresso fica salvo no próprio celular.

## Arquivos

- `index.html` — o jogo inteiro (HTML, CSS e JavaScript num arquivo só)
- `app.webmanifest` — nome, ícone e modo tela cheia do app
- `sw.js` — guarda o jogo no aparelho para funcionar offline. **Ao publicar uma versão nova, aumente `VERSION`** para os celulares baixarem a atualização.
- `icons/` — ícones do app

## Publicar (GitHub Pages)

1. No GitHub, abra o repositório → **Settings** → **Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, selecione a branch e a pasta `/ (root)` e salve.
3. Depois de 1–2 minutos o jogo fica em `https://<seu-usuário>.github.io/nenhum-zumbi-permitido/`.

## Instalar no celular

- **Android (Chrome):** abra o link → menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").
- **iPhone (Safari):** abra o link → botão Compartilhar → **Adicionar à Tela de Início**.

## Barro Catarina (pasta `trilha/`)

Outro jogo, independente do Cidade Barricada: trilha de jipe em 3D e 3ª pessoa, com atoleiro, rio, pedra, pinguela e guincho. Com o GitHub Pages ligado, abre em `https://<seu-usuário>.github.io/nenhum-zumbi-permitido/trilha/`.

- `js/jipes.js`: os jipes de base. Para adicionar um modelo, copie um bloco e troque medidas e peças originais.
- `js/pecas.js`: catálogo de peças (motor, turbo, câmbio, caixa, eixo, pneu...) e a conta que junta tudo. Peça nova é uma linha na lista. `ok: 1` marca número conferido em ficha técnica; sem isso, a oficina mostra como aproximado.
- `js/pneus.js`: catálogo de pneus por marca, modelo e medida, com peso e as notas de 1 a 100 (barro, pedra, areia, asfalto, furo, inércia). Para adicionar um pneu, inclua uma linha em `MODELOS`. `js/banda.js` guarda o contorno dos cravos e dos cortes de cada pneu, decalcado de fotos dos pneus reais.
- `js/encaixe.js`: o que cabe de verdade em cada jipe. Cada combinação encaixa direto, pede adaptação (com preço e peso) ou não cabe (com o motivo). Os limites de cada jipe ficam em `jipes.js` (`vao`, `semRel`, `pneuMax`, `direto`, `ifs` para frente independente) e as medidas das peças em `pecas.js`.
- `js/garagem.js`: o que é seu (dinheiro, jipes e peças soltas) e as regras de montar, tirar e passar peça de um jipe para outro. `js/oficina.js`: tela da oficina, com galpão, montagem, regulagem e dinamômetro. `js/loja.js`: tela da loja, jipes de um lado e peças do outro.
- `js/mapa.js` e `js/estados.js`: mapa do Brasil, com a modalidade e o solo de cada estado. Um estado abre sozinho quando alguma trilha em `trilhas.js` tiver o `uf` dele. Contornos de [@svg-maps/brazil](https://github.com/VictorCazanave/svg-maps), de Victor Cazanave ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), simplificados.
- `js/encontro.js`: encontro de jipeiros. Quatro provas (Trilhão de fim de semana, Prova de atoleiro, Subida impossível e Raid de regularidade) em quatro categorias (original, preparado, monstro e caminhão), com data: cada uma abre por 4 corridas e fecha por 4. As arenas usam `cresce` (atoleiro que afunda) e `arco` (rampa que empina) em `js/terreno.js`; público e faixas estão em `festa()`, de `js/cenas.js`. `node trilha/teste/encontro.mjs [regras | 0 a 2]` confere.
- Surpresas novas (`js/eventos.js`, `doDesenho`): caminhão atravessado na subida, enchente que sobe e depois baixa, bifurcação sem GPS com um lado de brejo, pedra rolando do barranco e noite caindo no meio do caminho. Saem do desenho da trilha, sem lista à mão. `node trilha/teste/eventos.mjs [0 a 3]` confere.
- `js/servicos.js`: o quadro de serviços da carreira. Fretes e chamados de resgate aparecem em algumas trilhas (`quantos`), de preferência nas já feitas, vencem em 4 a 9 corridas e pagam por peso e dificuldade. `js/reboque.js`: a física de puxar quem atolou, na cinta ou no cabo do guincho com a frente ancorada. `node trilha/teste/servicos.mjs` e `node trilha/teste/resgate.mjs` conferem.
- `js/fretes.js`: os fretes. `VEICULOS` diz a classe (jipe, camionete, caminhão), a carga útil e o espaço da caçamba de cada um; `CARGAS` é o catálogo, uma linha por frete; `preco` é quanto paga e `Carga` é como ela estraga no caminho. `js/cargas.js` desenha os volumes e os passageiros. `node trilha/teste/fretes.mjs` confere.
- `js/carreira.js`: as regras do dinheiro (prêmio, bônus, frete, combustível, conserto, estrelas que abrem trilha). `LEI` e `INICIO` são os valores para ajustar; o preço de cada jipe é o campo `preco` em `jipes.js`.
- `js/preparo.js`: que preparo cada trilha pede, quantas vezes o trator ajuda e quanto custa ser rebocado para casa. Trilha sem `preparo` continua dando para fazer com jipe original; `monstro: true` é a categoria Só Monstro, sem trator.
- `js/trilhas.js`: trilhas. Uma trilha é uma lista de trechos; para criar outra, copie e mude. `sobe` faz a ladeira, `lado` deixa um desvio no atoleiro, e `pocas`, `raizes`, `pedra` e `capim` espalham detalhe pela trilha toda. `lajedo` e `matacoes` são os trechos de granito (lombo liso e blocos redondos), e `granito: true` põe pedra grande e laje aflorada em volta. `laje`, `leito` e `banhado` são os do Rio Grande do Sul (basalto com quina e limo, rio por dentro, turfa alagada); `campo`, `taipa`, `varzea` e `canion` mudam a paisagem. `amazonia: true` põe a mata alta e a água preta (com `aterro`, vira igapó), e `asfalto` é o asfalto velho da BR-319. `arenal: true` é a estrada de areia do Jalapão: o `areiao` ganha rodeira (`fundo`), entra a `costela` (chão ondulado), e `cristal`, `chapada`, `laranja` e `fervedouros` cuidam da paisagem. `cascalho`, `vocoroca` e `calcada` nasceram em Minas; `cava` e `tocos` no Paraná; `ponte` e `aterro` no Mato Grosso, com `solo`, `pinus`, `ipe`, `cupim` e `fauna` para a paisagem. Nas serras de Santa Catarina, `curvas` faz cotovelos em qualquer trecho, `corte` abre a estrada no meio da rocha, `paredao` levanta a encosta, e entram os trechos `concreto` e `gelo`.
- `js/picadas.js`: as 52 trilhas fechadas e duras, duas por estado (menos Santa Catarina, que já tem 11), escritas com atalhos por tipo de trecho. Usam `facao` (valas que serpenteiam entre paredes de barro, com soleira, água no fundo e degrau na saída), `lamacal` (atoleiro na subida, em patamares) e `fechada: 0 a 1` (estrada estreita, barranco dos dois lados e mato encostado).
- `js/guinchos.js`: o desenho de cada guincho (`gu1` a `gu9`), com guia, cabo e gancho próprios. `APOIO` diz quanto a base sobe e avança nos carros de para-choque de plástico.
- `js/lugares.js`: o que só existe em um lugar (locomotiva da Madeira-Mamoré, Marco Zero, geoglifo, Farol do Cabeço, Forte Príncipe da Beira, arrozal, Torre Digital). Na trilha, `marcos: [[peça, ponto de 0 a 1, lado]]` põe a peça na beira; `terreno.js` procura o ponto mais plano, abre a mata e faz bater no jipe.
- `js/eventos.js`: eventos sorteados a cada largada (árvore caída, árvore gigante, barreira, porteira, bicho, atolado, chuvarada, cerração, vento, areia nova na estrada, queimada). `LUGAR` diz o que pode acontecer em cada trilha e `FOLGA` quanto tempo cada um dá a mais na medalha. `doRio` muda a cada largada a fundura do igarapé (`varia`) e se a ponte com `desvio` caiu. `js/cenas.js`: o que se vê e o que se faz em cada evento.
- `js/terreno.js` e `js/fisica.js`: chão, barro e jipe, sem nada de desenho. A constante `ARR` em `fisica.js` é o botão geral de dificuldade do barro.
- `js/carrocerias.js`: a lataria de cada jipe, desenhada em metros. Modelo novo com cara própria é uma função aqui, ligada pelo campo `carroceria` em `jipes.js`. `js/picapes.js` faz o mesmo para os carros mais novos, de frente curva: farol, grade e para-choque são desenhados numa folha que o código dobra em volta do carro.
- `js/mundo.js`, `js/modelo.js`, `js/texturas.js`, `js/particulas.js`: o que se vê. As texturas (folhagem, terra, barro, pedra, folha caída, grama e areia) são desenhadas no aparelho.
- `js/relva.js`: grama em pé em volta do jipe (cada canteiro tem lugar fixo; some primeiro se o aparelho sofrer) e capim com raiz na beira dos barrancos.
- `js/pelagem.js`: junta as peças de cada bicho numa malha só e pinta pelo, pena, lã, escama e casco.
- Dificuldade: `ARR`, `ARA`, `SURRA` e `CARTER` no alto de `js/fisica.js` dizem quanto o barro segura e quanto a pancada em velocidade quebra. `regos` e `fundoRego` em `js/trilhas.js` põem valas de enxurrada na estrada.
- `js/pesadas.js`: as caminhonetes pesadas (Ford F-4000 e F-250, Agrale Marruá AM300, Ram 2500). São as que têm `gr` em `jipes.js`: usam peças grandes (Dana 60, 70 e 80, AAM, câmbio de caminhão leve), recusam peça de jipe pequeno e aceitam pneu de até 40 a 42 polegadas; `gr: 2` também aceita o pneu militar de aro 20. Peça com `porte` só cabe em carro que pese isso ou mais; pneu com `duplo` é o rodado duplo da F-4000.
- `js/furgoes.js`: Iveco Daily 4x4 e Volvo C303. A Daily segue a regra `gr` das pesadas; o C303 usa a regra dos jipes, com pórtico (`portalv`), bloqueio a vácuo (`bl8`) e relação 5,99 ou 7,10 que só servem entre si.
- `js/classicos.js`: CBT Javali, JPX Montez, Cherokee XJ, F-1000, D-20 e a gaiola tubular. O Montez é independente nas quatro (`ifs` no carro e no eixo `jpxt`). `gaiola: 1` tira a lataria, dispensa para-choque, teto e bagageiro no encaixe e pede pneu de 34" para cima; `FRAGIL` em `pecas.js` diz quanto ela aguenta menos na suspensão, nos eixos e no radiador; a direção `di2` tem o freio que corta a roda de dentro na curva fechada.
- `js/caminhoes.js`: a lataria dos caminhões 4x4 (Unimog 406 e U1300L, Mercedes LA-1113, Engesa EE-15). Caminhão é o que tem `cam: 1` em `jipes.js`: usa eixo, caixa e pneu próprios (também marcados com `cam`), aro 20, câmera mais longe e centro de massa mais alto (`alto`). `unimog: 1` trava câmbio, caixa e eixos no conjunto do próprio modelo.
- `js/escultura.js`: empurra a chapa lateral para formar para-lamas, barriga da porta e vincos. `js/desenhos.js`: o desenho da roda de fábrica de cada jipe, ligado pelo campo `roda.des` em `jipes.js`.
- `js/roda.js` (pneu e aro), `js/porbaixo.js` (chassi, eixos, molas, amortecedores, freio, direção, escape), `js/kit.js` (peças básicas e cores) e `js/pintura.js` (acabamento, poeira e barro): os detalhes do carro. O desenho muda conforme a peça montada.
- `js/estudio.js`: o galpão da oficina, com girar, aproximar, erguer, tirar as rodas e comparar com o original. `VISTA` diz de onde olhar e `DA` liga cada campo da oficina a uma vista.
- `js/motores.js`: o ronco de cada motor, calculado explosão por explosão. A tabela `RONCO` tem a receita de cada um (tipo de injeção, batida, escape, tuchos, engrenagem, hélice, turbina); `node trilha/teste/ronco.mjs` confere. `js/som.js`: toca o ronco e faz os outros sons, todos calculados (a única gravação é a batida do diesel). As pancadas de suspensão e assoalho (`lataria`) saem do que a física anota em `jipe.sons`. `js/main.js`: menu, controles, câmera e regras.
- `js/batidas.js`: batidas de motores a diesel de verdade, usadas por `js/motores.js` (campo `voz`: gravação e tom). Recortes de gravações em domínio público (CC0) do Freesound: [chlund 500193](https://freesound.org/people/chlund/sounds/500193/), [soundjoao 325809](https://freesound.org/people/soundjoao/sounds/325809/), [C-V 565598](https://freesound.org/people/C-V/sounds/565598/), [ibirdfilm 128160](https://freesound.org/people/ibirdfilm/sounds/128160/), [kyles 453415](https://freesound.org/people/kyles/sounds/453415/), [qubodup 187564](https://freesound.org/people/qubodup/sounds/187564/).
- `lib/`: three.js r180 (licença MIT), já incluído.
- `node trilha/teste/arremesso.mjs 0/4`: põe um motorista desleixado em cada barranco, vala, degrau e desmoronamento de todas as trilhas, dos dois lados e em quatro jeitos de dirigir, e conta quantas vezes o carro sobe, gira ou tomba mais depressa do que a física permite. `0/4` roda uma parte de quatro; aceita também outra pasta do jogo, para comparar antes e depois.
- `node trilha/teste/preparo.mjs`: confere que a F-75 de fábrica fica nas trilhas que pedem preparo, que passa com ele, e que no Só Monstro nem pneu 33 passa. Aceita ids de trilha (`preparo.mjs serra,cheia`).
- `node trilha/teste/pecas.mjs serra`: teste peça por peça. Tira uma peça de cada vez da receita e conta quantos jipes ainda passam; serve para ver se cada peça recomendada faz falta de verdade.
- `node trilha/teste/piloto.mjs`: piloto automático que confere se todas as trilhas dão para completar, com jipe original e preparado. Nas três primeiras o jipe original tem que passar sem guincho. `node trilha/teste/areia.mjs`: confere que murchar, embalo e pneu largo ajudam na duna e que patinar enterra. `node trilha/teste/garagem.mjs`: confere que nenhuma peça some ou se duplica ao trocar de jipe. `node trilha/teste/arrancada.mjs`: mede a aceleração de cada jipe. `node trilha/teste/sistemas.mjs`: confere calibragem, quebra, guincho, bateria, pranchas, Hi-Lift, água e preparação de diesel.

Para rodar no computador: `python3 -m http.server` na raiz do repositório e abrir `http://localhost:8000/trilha/` (abrir o arquivo direto não funciona).
