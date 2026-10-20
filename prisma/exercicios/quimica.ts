import type { ExercicioSeed } from "./tipos";

export const quimica: ExercicioSeed[] = [
  {
    aulaSlug: "qui-cinetica-quimica",
    numero: 1,
    enunciado: "Um catalisador atua em uma reação química porque:",
    alternativas: [
      "Aumenta a energia de ativação da reação",
      "Altera o ΔH e desloca o equilíbrio",
      "É consumido durante a reação, formando produtos",
      "Diminui a energia de ativação por um caminho alternativo",
    ],
    correta: 3,
    explicacao:
      "O catalisador reduz a energia de ativação, acelerando a reação sem ser consumido e sem alterar o ΔH nem o equilíbrio.",
  },
  {
    aulaSlug: "qui-cinetica-quimica",
    numero: 2,
    enunciado: "Por que pulverizar um comprimido antes de ingeri-lo acelera sua dissolução?",
    alternativas: [
      "Porque aumenta a temperatura do meio",
      "Porque diminui a energia de ativação",
      "Porque aumenta a superfície de contato",
      "Porque aumenta a concentração do reagente",
    ],
    correta: 2,
    explicacao:
      "A pulverização aumenta a área exposta ao líquido, elevando o número de colisões efetivas entre as partículas.",
  },
  {
    aulaSlug: "qui-eletroquimica",
    numero: 1,
    enunciado: "Na pilha de Daniell, qual é o papel do zinco?",
    alternativas: [
      "Reduzir o Cu²⁺ e ocupar o cátodo",
      "Oxidar-se no ânodo e fornecer elétrons",
      "Permanecer inerte e apenas conduzir corrente",
      "Atuar como ponte salina entre as soluções",
    ],
    correta: 1,
    explicacao:
      "O zinco é o metal mais reativo e se oxida no ânodo, polo negativo, conforme Zn → Zn²⁺ + 2e⁻.",
  },
  {
    aulaSlug: "qui-eletroquimica",
    numero: 2,
    enunciado:
      "Dados E°(Cu²⁺/Cu) = +0,34 V e E°(Zn²⁺/Zn) = -0,76 V, qual é o ΔE° da pilha?",
    alternativas: ["+0,42 V", "-1,10 V", "+1,10 V", "+0,34 V"],
    correta: 2,
    explicacao:
      "ΔE° = E° do cátodo - E° do ânodo = 0,34 - (-0,76) = +1,10 V, valor positivo que indica reação espontânea.",
  },
  {
    aulaSlug: "qui-equilibrio-quimico",
    numero: 1,
    enunciado:
      "No processo N₂(g) + 3H₂(g) ⇌ 2NH₃(g), o aumento da pressão desloca o equilíbrio para:",
    alternativas: [
      "Os reagentes, que ocupam mais volume",
      "Os produtos, que têm menos mols de gás",
      "Nenhum lado, pois a pressão não interfere",
      "O lado do catalisador",
    ],
    correta: 1,
    explicacao:
      "Com pressão maior, o sistema favorece o lado com menos mols gasosos: 2 mol de NH₃ contra 4 mol de reagentes.",
  },
  {
    aulaSlug: "qui-equilibrio-quimico",
    numero: 2,
    enunciado: "Uma solução apresenta [H⁺] = 10⁻³ mol/L. Qual é o seu pH?",
    alternativas: ["3", "7", "11", "10⁻³"],
    correta: 0,
    explicacao: "pH = -log[H⁺] = -log(10⁻³) = 3, portanto a solução é ácida.",
  },
  {
    aulaSlug: "qui-estequiometria",
    numero: 1,
    enunciado: "Quantos mols há em 90 g de água (H₂O, massa molar 18 g/mol)?",
    alternativas: ["0,2 mol", "2 mol", "5 mol", "18 mol"],
    correta: 2,
    explicacao: "n = m/MM = 90/18 = 5 mol.",
  },
  {
    aulaSlug: "qui-estequiometria",
    numero: 2,
    enunciado:
      "Na reação 2H₂ + O₂ → 2H₂O, quantos gramas de água são formados a partir de 4 g de H₂?",
    alternativas: ["18 g", "36 g", "72 g", "9 g"],
    correta: 1,
    explicacao:
      "4 g de H₂ correspondem a 2 mol; pela proporção 2:2, formam-se 2 mol de H₂O, ou seja, 2 × 18 = 36 g.",
  },
  {
    aulaSlug: "qui-funcoes-inorganicas",
    numero: 1,
    enunciado: "Qual das substâncias abaixo é uma base de Arrhenius?",
    alternativas: ["NaOH", "HCl", "H₂SO₄", "CO₂"],
    correta: 0,
    explicacao:
      "Bases liberam OH⁻ em solução aquosa; o NaOH é um hidróxido que se dissocia em Na⁺ e OH⁻.",
  },
  {
    aulaSlug: "qui-funcoes-inorganicas",
    numero: 2,
    enunciado: "A reação HCl + NaOH → NaCl + H₂O é classificada como:",
    alternativas: ["Síntese", "Decomposição", "Oxirredução", "Neutralização"],
    correta: 3,
    explicacao:
      "Ácido e base reagem formando sal e água, o que caracteriza uma neutralização.",
  },
  {
    aulaSlug: "qui-ligacoes-quimicas",
    numero: 1,
    enunciado: "O composto NaCl é formado por qual tipo de ligação?",
    alternativas: [
      "Covalente apolar",
      "Metálica",
      "Covalente polar",
      "Iônica",
    ],
    correta: 3,
    explicacao:
      "O sódio é metal e doa elétron ao cloro, não metal, formando os íons Na⁺ e Cl⁻ unidos por ligação iônica.",
  },
  {
    aulaSlug: "qui-ligacoes-quimicas",
    numero: 2,
    enunciado:
      "A água apresenta ponto de ebulição anormalmente alto porque suas moléculas se atraem por:",
    alternativas: [
      "Dispersões de London",
      "Ligações iônicas",
      "Ligações de hidrogênio",
      "Ligações metálicas",
    ],
    correta: 2,
    explicacao:
      "As ligações de hidrogênio entre o H e o O de moléculas vizinhas são fortes e elevam o ponto de ebulição da água.",
  },
  {
    aulaSlug: "qui-modelos-atomicos",
    numero: 1,
    enunciado:
      "O experimento da lâmina de ouro com partículas alfa levou Rutherford a concluir que o átomo:",
    alternativas: [
      "É uma esfera maciça e indivisível",
      "Tem elétrons incrustados em uma esfera positiva",
      "Possui núcleo pequeno, denso e positivo, com grande espaço vazio",
      "Tem elétrons em níveis de energia definidos",
    ],
    correta: 2,
    explicacao:
      "A maioria das partículas atravessava a lâmina, mas algumas desviavam, indicando um núcleo pequeno e positivo e muita região vazia.",
  },
  {
    aulaSlug: "qui-modelos-atomicos",
    numero: 2,
    enunciado: "Um átomo tem Z = 17 e A = 37. Quantos nêutrons ele possui?",
    alternativas: ["17", "20", "37", "54"],
    correta: 1,
    explicacao: "N = A - Z = 37 - 17 = 20 nêutrons.",
  },
  {
    aulaSlug: "qui-quimica-ambiental",
    numero: 1,
    enunciado:
      "Qual poluente é o principal responsável pela destruição da camada de ozônio?",
    alternativas: ["CO₂", "SO₂", "CFC", "CH₄"],
    correta: 2,
    explicacao:
      "Os CFCs liberam cloro na estratosfera, que destrói o ozônio; o Protocolo de Montreal reduziu seu uso.",
  },
  {
    aulaSlug: "qui-quimica-ambiental",
    numero: 2,
    enunciado: "A eutrofização de um lago ocorre na sequência:",
    alternativas: [
      "Excesso de nutrientes → proliferação de algas → consumo de O₂ → morte de peixes",
      "Excesso de nutrientes → morte de peixes → proliferação de algas → consumo de O₂",
      "Consumo de O₂ → proliferação de algas → excesso de nutrientes → morte de peixes",
      "Proliferação de algas → excesso de nutrientes → morte de peixes → consumo de O₂",
    ],
    correta: 0,
    explicacao:
      "Nitratos e fosfatos estimulam as algas; a decomposição delas consome o oxigênio dissolvido e causa a morte dos peixes.",
  },
  {
    aulaSlug: "qui-quimica-organica",
    numero: 1,
    enunciado: "O composto CH₃-CH₂-OH pertence à função:",
    alternativas: ["Cetona", "Aldeído", "Álcool", "Éster"],
    correta: 2,
    explicacao:
      "O grupo -OH está ligado a um carbono saturado, o que caracteriza um álcool; nesse caso, o etanol.",
  },
  {
    aulaSlug: "qui-quimica-organica",
    numero: 2,
    enunciado: "A reação entre um ácido carboxílico e um álcool produz:",
    alternativas: ["Sal e água", "Aldeído e H₂", "Amina e água", "Éster e água"],
    correta: 3,
    explicacao:
      "É a esterificação: ácido + álcool → éster + água, reação usada na produção de aromas e biodiesel.",
  },
  {
    aulaSlug: "qui-radioatividade",
    numero: 1,
    enunciado:
      "No decaimento alfa, o núcleo emitido é um hélio-4. Como variam A e Z do núcleo original?",
    alternativas: [
      "A diminui 4 e Z diminui 2",
      "A diminui 2 e Z diminui 4",
      "A permanece e Z aumenta 1",
      "A diminui 4 e Z aumenta 2",
    ],
    correta: 0,
    explicacao:
      "A partícula alfa tem 2 prótons e 2 nêutrons, então o núcleo perde 4 unidades de massa e 2 de número atômico.",
  },
  {
    aulaSlug: "qui-radioatividade",
    numero: 2,
    enunciado:
      "O césio-137 tem meia-vida de cerca de 30 anos. Após 90 anos, qual fração da amostra resta?",
    alternativas: ["1/2", "1/4", "1/8", "1/16"],
    correta: 2,
    explicacao:
      "90 anos correspondem a 3 meias-vidas; resta (1/2)³ = 1/8 da amostra inicial.",
  },
  {
    aulaSlug: "qui-reacoes-quimicas",
    numero: 1,
    enunciado: "A equação 2H₂O₂ → 2H₂O + O₂ representa uma reação de:",
    alternativas: ["Decomposição", "Síntese", "Deslocamento", "Dupla troca"],
    correta: 0,
    explicacao:
      "Um único reagente se decompõe em duas substâncias, o que caracteriza a análise ou decomposição.",
  },
  {
    aulaSlug: "qui-reacoes-quimicas",
    numero: 2,
    enunciado:
      "Na oxirredução, a espécie que perde elétrons sofre ___ e atua como agente ___.",
    alternativas: [
      "redução; oxidante",
      "oxidação; oxidante",
      "oxidação; redutor",
      "redução; redutor",
    ],
    correta: 2,
    explicacao:
      "Quem perde elétrons oxida e provoca a redução da outra espécie, sendo por isso o agente redutor.",
  },
  {
    aulaSlug: "qui-solucoes",
    numero: 1,
    enunciado:
      "Qual é a molaridade de uma solução com 4 g de NaOH (massa molar 40 g/mol) em 500 mL?",
    alternativas: ["0,1 mol/L", "0,2 mol/L", "0,4 mol/L", "2,0 mol/L"],
    correta: 1,
    explicacao:
      "n = 4/40 = 0,1 mol; M = n/V = 0,1/0,5 = 0,2 mol/L.",
  },
  {
    aulaSlug: "qui-solucoes",
    numero: 2,
    enunciado:
      "Diluem-se 100 mL de solução 0,2 mol/L até o volume final de 500 mL. Qual é a nova concentração?",
    alternativas: ["0,10 mol/L", "0,20 mol/L", "0,50 mol/L", "0,04 mol/L"],
    correta: 3,
    explicacao:
      "Na diluição, C₁V₁ = C₂V₂: 0,2 × 100 = C₂ × 500, logo C₂ = 0,04 mol/L.",
  },
  {
    aulaSlug: "qui-tabela-periodica",
    numero: 1,
    enunciado: "Qual elemento é o mais eletronegativo da tabela periódica?",
    alternativas: ["Oxigênio", "Flúor", "Cloro", "Hélio"],
    correta: 1,
    explicacao:
      "A eletronegatividade cresce para cima e para a direita; o flúor é o elemento mais eletronegativo.",
  },
  {
    aulaSlug: "qui-tabela-periodica",
    numero: 2,
    enunciado: "Os halogênios (grupo 17) tendem a formar íons com carga:",
    alternativas: ["-1", "+1", "+2", "-2"],
    correta: 0,
    explicacao:
      "Com 7 elétrons na camada de valência, ganham 1 elétron para completar o octeto e formam ânions de carga -1.",
  },
  {
    aulaSlug: "qui-termoquimica",
    numero: 1,
    enunciado: "Uma reação exotérmica é aquela que:",
    alternativas: [
      "Absorve calor e tem ΔH > 0",
      "Não troca energia com o ambiente",
      "Absorve calor e tem ΔH < 0",
      "Libera calor e tem ΔH < 0",
    ],
    correta: 3,
    explicacao:
      "Na reação exotérmica, a entalpia dos produtos é menor que a dos reagentes, então ΔH é negativo e há liberação de calor.",
  },
  {
    aulaSlug: "qui-termoquimica",
    numero: 2,
    enunciado: "A Lei de Hess afirma que o ΔH de uma reação global é:",
    alternativas: [
      "Sempre igual a zero",
      "O produto dos ΔH das etapas",
      "A soma dos ΔH das etapas",
      "A diferença entre os ΔH das etapas",
    ],
    correta: 2,
    explicacao:
      "A variação de entalpia depende apenas dos estados inicial e final, equivalendo à soma algébrica dos ΔH das etapas.",
  },
];
