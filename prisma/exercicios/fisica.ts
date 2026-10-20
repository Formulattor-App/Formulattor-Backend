import type { ExercicioSeed } from "./tipos";

export const fisica: ExercicioSeed[] = [
  {
    aulaSlug: "fis-cinematica",
    numero: 1,
    enunciado:
      "Um carro parte do km 30 de uma rodovia e chega ao km 150 em 2 h. Qual é a sua velocidade média?",
    alternativas: ["30 km/h", "45 km/h", "50 km/h", "60 km/h"],
    correta: 3,
    explicacao:
      "O deslocamento é ΔS = 150 - 30 = 120 km; logo v = ΔS/Δt = 120/2 = 60 km/h.",
  },
  {
    aulaSlug: "fis-cinematica",
    numero: 2,
    enunciado:
      "Em um gráfico de velocidade × tempo, a área entre a linha do gráfico e o eixo do tempo representa...",
    alternativas: [
      "a aceleração média",
      "a variação de velocidade",
      "o deslocamento",
      "a força resultante",
    ],
    correta: 2,
    explicacao:
      "A área sob o gráfico v×t corresponde ao deslocamento, pois acumula o efeito da velocidade ao longo do tempo.",
  },
  {
    aulaSlug: "fis-dinamica",
    numero: 1,
    enunciado:
      "Uma força resultante de 30 N atua sobre um corpo de 6 kg. Qual é a aceleração adquirida?",
    alternativas: ["0,2 m/s²", "5 m/s²", "24 m/s²", "180 m/s²"],
    correta: 1,
    explicacao: "Pela 2ª Lei de Newton, a = F/m = 30/6 = 5 m/s².",
  },
  {
    aulaSlug: "fis-dinamica",
    numero: 2,
    enunciado:
      "Uma pessoa está em um elevador que sobe com aceleração. A força normal exercida pelo piso sobre ela é...",
    alternativas: [
      "maior que o peso",
      "igual ao peso",
      "menor que o peso",
      "nula",
    ],
    correta: 0,
    explicacao:
      "Com aceleração para cima, N - P = m·a, então N > P, o que dá a sensação de peso aparente maior.",
  },
  {
    aulaSlug: "fis-eletricidade",
    numero: 1,
    enunciado:
      "Um chuveiro ligado a 220 V é percorrido por uma corrente de 20 A. Qual é a sua potência?",
    alternativas: ["240 W", "1 100 W", "4 400 W", "44 000 W"],
    correta: 2,
    explicacao: "A potência é P = U·i = 220·20 = 4 400 W.",
  },
  {
    aulaSlug: "fis-eletricidade",
    numero: 2,
    enunciado:
      "Dois resistores de 6 Ω e 3 Ω são associados em paralelo. Qual é a resistência equivalente?",
    alternativas: ["2 Ω", "3 Ω", "4,5 Ω", "9 Ω"],
    correta: 0,
    explicacao:
      "Em paralelo, 1/Req = 1/6 + 1/3 = 1/2, logo Req = 2 Ω, menor que a menor das resistências.",
  },
  {
    aulaSlug: "fis-eletromagnetismo",
    numero: 1,
    enunciado:
      "Para que apareça corrente induzida em uma espira, é necessário...",
    alternativas: [
      "um campo magnético estático e intenso",
      "uma pilha ligada aos terminais da espira",
      "variação do fluxo magnético através dela",
      "um núcleo de ferro fixo ao lado da espira",
    ],
    correta: 2,
    explicacao:
      "Segundo a lei de Faraday, a corrente induzida surge quando o fluxo magnético varia, e não com um campo estático.",
  },
  {
    aulaSlug: "fis-eletromagnetismo",
    numero: 2,
    enunciado:
      "Uma usina hidrelétrica, ao gerar eletricidade, converte energia...",
    alternativas: [
      "elétrica em mecânica, como um motor",
      "térmica em elétrica, como uma pilha",
      "química em elétrica, como uma bateria",
      "mecânica em elétrica, como um gerador",
    ],
    correta: 3,
    explicacao:
      "A turbina fornece energia mecânica ao gerador, que a converte em energia elétrica por indução.",
  },
  {
    aulaSlug: "fis-estatica",
    numero: 1,
    enunciado:
      "Uma força de 20 N é aplicada perpendicularmente a 0,5 m do eixo de uma porta. Qual é o momento dessa força?",
    alternativas: ["0,025 N·m", "10 N·m", "20,5 N·m", "40 N·m"],
    correta: 1,
    explicacao: "M = F·d·sen θ = 20·0,5·1 = 10 N·m.",
  },
  {
    aulaSlug: "fis-estatica",
    numero: 2,
    enunciado:
      "Em uma gangorra em equilíbrio, uma criança de 30 kg está a 2 m do apoio. A que distância do apoio deve ficar uma criança de 20 kg do outro lado?",
    alternativas: ["1,0 m", "1,5 m", "2,0 m", "3,0 m"],
    correta: 3,
    explicacao: "Os momentos se igualam: 30·2 = 20·d, então d = 3 m.",
  },
  {
    aulaSlug: "fis-fisica-moderna",
    numero: 1,
    enunciado:
      "Uma amostra radioativa tem meia-vida de 10 anos. Após 20 anos, que fração da amostra original permanece?",
    alternativas: ["1/2", "1/4", "1/8", "1/16"],
    correta: 1,
    explicacao:
      "Em 20 anos ocorrem duas meias-vidas, então resta (1/2)² = 1/4 da amostra.",
  },
  {
    aulaSlug: "fis-fisica-moderna",
    numero: 2,
    enunciado:
      "Os painéis solares fotovoltaicos produzem eletricidade a partir de qual fenômeno?",
    alternativas: [
      "efeito fotoelétrico",
      "efeito Joule",
      "indução eletromagnética",
      "ressonância magnética",
    ],
    correta: 0,
    explicacao:
      "No efeito fotoelétrico, a luz arranca elétrons do material e gera corrente elétrica, princípio das células fotovoltaicas.",
  },
  {
    aulaSlug: "fis-gravitacao",
    numero: 1,
    enunciado:
      "Se a distância entre dois corpos massivos for dobrada, a força gravitacional entre eles...",
    alternativas: ["cai a um quarto", "dobra", "cai à metade", "quadruplica"],
    correta: 0,
    explicacao:
      "Na Lei da Gravitação Universal, F é inversamente proporcional a d²; ao dobrar d, F cai para 1/4.",
  },
  {
    aulaSlug: "fis-gravitacao",
    numero: 2,
    enunciado:
      "Um astronauta de 80 kg está na Lua, onde g ≈ 1,6 m/s². Qual é o seu peso lá?",
    alternativas: ["80 N", "128 N", "480 N", "800 N"],
    correta: 1,
    explicacao:
      "P = m·g = 80·1,6 = 128 N; a massa continua 80 kg, mas o peso depende da gravidade local.",
  },
  {
    aulaSlug: "fis-hidrostatica",
    numero: 1,
    enunciado:
      "Qual é a pressão hidrostática da água (d = 1 000 kg/m³) a 2 m de profundidade? Use g = 10 m/s².",
    alternativas: ["2 000 Pa", "10 000 Pa", "20 000 Pa", "200 000 Pa"],
    correta: 2,
    explicacao: "Pela lei de Stevin, P = d·g·h = 1 000·10·2 = 20 000 Pa.",
  },
  {
    aulaSlug: "fis-hidrostatica",
    numero: 2,
    enunciado:
      "Em uma prensa hidráulica, aplica-se 500 N ao êmbolo de 100 cm². Qual é a força transmitida ao êmbolo de 10 cm²?",
    alternativas: ["50 N", "5 N", "500 N", "5 000 N"],
    correta: 0,
    explicacao:
      "Pelo Princípio de Pascal, a pressão se conserva: 500/100 = F/10, logo F = 50 N.",
  },
  {
    aulaSlug: "fis-ondulatoria",
    numero: 1,
    enunciado:
      "Uma onda tem frequência de 50 Hz e comprimento de onda de 4 m. Qual é a sua velocidade?",
    alternativas: ["12,5 m/s", "54 m/s", "100 m/s", "200 m/s"],
    correta: 3,
    explicacao: "v = λ·f = 4·50 = 200 m/s.",
  },
  {
    aulaSlug: "fis-ondulatoria",
    numero: 2,
    enunciado: "O som não se propaga no vácuo porque...",
    alternativas: [
      "é uma onda eletromagnética",
      "é uma onda mecânica e precisa de um meio material",
      "sua frequência é baixa demais",
      "sua amplitude é pequena demais",
    ],
    correta: 1,
    explicacao:
      "O som é uma onda mecânica: sua vibração precisa de um meio material, ao contrário da luz.",
  },
  {
    aulaSlug: "fis-quantidade-de-movimento",
    numero: 1,
    enunciado:
      "Um caminhão de 2 000 kg se move a 10 m/s. Qual é a sua quantidade de movimento?",
    alternativas: [
      "200 kg·m/s",
      "2 000 kg·m/s",
      "20 000 kg·m/s",
      "200 000 kg·m/s",
    ],
    correta: 2,
    explicacao: "Q = m·v = 2 000·10 = 20 000 kg·m/s.",
  },
  {
    aulaSlug: "fis-quantidade-de-movimento",
    numero: 2,
    enunciado: "O airbag reduz os ferimentos em uma colisão porque...",
    alternativas: [
      "aumenta o tempo de contato e diminui a força do impacto",
      "elimina a quantidade de movimento do ocupante",
      "anula o impulso sofrido pelo ocupante",
      "aumenta a massa do ocupante no choque",
    ],
    correta: 0,
    explicacao:
      "Com impulso I = F·Δt igual à variação de Q, aumentar Δt reduz F; o airbag não anula o impulso.",
  },
  {
    aulaSlug: "fis-termologia",
    numero: 1,
    enunciado: "A temperatura de 25 °C corresponde, em kelvin, a...",
    alternativas: ["248 K", "273 K", "298 K", "313 K"],
    correta: 2,
    explicacao: "T_K = T_C + 273 = 25 + 273 = 298 K.",
  },
  {
    aulaSlug: "fis-termologia",
    numero: 2,
    enunciado:
      "Na ebulição da água a 100 °C, sob pressão normal, o calor recebido faz com que...",
    alternativas: [
      "a temperatura suba continuamente até 200 °C",
      "a temperatura caia, pois o vapor é mais frio",
      "não haja troca de calor, pois a temperatura é constante",
      "a água mude de estado sem variar a temperatura",
    ],
    correta: 3,
    explicacao:
      "Esse é o calor latente (Q = m·L): durante a mudança de estado, a temperatura permanece constante.",
  },
  {
    aulaSlug: "fis-trabalho-e-energia",
    numero: 1,
    enunciado:
      "Uma força de 50 N puxa um bloco por 4 m na mesma direção do deslocamento. Qual é o trabalho realizado?",
    alternativas: ["12,5 J", "200 J", "250 J", "1 000 J"],
    correta: 1,
    explicacao:
      "Como força e deslocamento são paralelos, W = F·d = 50·4 = 200 J.",
  },
  {
    aulaSlug: "fis-trabalho-e-energia",
    numero: 2,
    enunciado:
      "Uma bola de 0,5 kg cai de 5 m de altura. Desprezando o atrito e usando g = 10 m/s², qual é sua energia cinética ao atingir o solo?",
    alternativas: ["5 J", "10 J", "25 J", "50 J"],
    correta: 2,
    explicacao:
      "Toda a energia potencial (m·g·h = 0,5·10·5 = 25 J) se converte em energia cinética.",
  },
  {
    aulaSlug: "fis-optica",
    numero: 1,
    enunciado: "A miopia é corrigida com lentes...",
    alternativas: [
      "divergentes, pois a imagem se forma antes da retina",
      "convergentes, pois a imagem se forma depois da retina",
      "cilíndricas, pois a córnea é irregular",
      "planas, pois não desviam a luz",
    ],
    correta: 0,
    explicacao:
      "Na miopia a imagem se forma antes da retina; a lente divergente espalha os raios e desloca a imagem para a retina.",
  },
  {
    aulaSlug: "fis-optica",
    numero: 2,
    enunciado: "Ao passar do ar para a água, a luz...",
    alternativas: [
      "afasta-se da normal e aumenta a velocidade",
      "mantém a direção e a velocidade",
      "aproxima-se da normal e diminui a velocidade",
      "sofre reflexão total e não entra na água",
    ],
    correta: 2,
    explicacao:
      "A água é um meio mais lento (maior índice de refração), então a luz diminui a velocidade e se aproxima da normal.",
  },
];
