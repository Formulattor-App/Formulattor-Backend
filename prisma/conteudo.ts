export type ConteudoItem = {
  dir: "Fisica" | "Quimica" | "2-Matematica";
  arquivo: string;
  slug: string;
  materia_id: 1 | 2 | 3;
};

// Manifesto estável do conteúdo: o slug amarra aulas antigas e exercícios
// mesmo que os IDs autoincrementais mudem em um reset de banco.
export const CONTEUDO: ConteudoItem[] = [
  { dir: "Fisica", arquivo: "Cinemática.md", slug: "fis-cinematica", materia_id: 1 },
  { dir: "Fisica", arquivo: "Dinâmica.md", slug: "fis-dinamica", materia_id: 1 },
  { dir: "Fisica", arquivo: "Eletricidade.md", slug: "fis-eletricidade", materia_id: 1 },
  { dir: "Fisica", arquivo: "Eletromagnetismo.md", slug: "fis-eletromagnetismo", materia_id: 1 },
  { dir: "Fisica", arquivo: "Estática.md", slug: "fis-estatica", materia_id: 1 },
  { dir: "Fisica", arquivo: "Física Moderna.md", slug: "fis-fisica-moderna", materia_id: 1 },
  { dir: "Fisica", arquivo: "Gravitação.md", slug: "fis-gravitacao", materia_id: 1 },
  { dir: "Fisica", arquivo: "Hidrostática.md", slug: "fis-hidrostatica", materia_id: 1 },
  { dir: "Fisica", arquivo: "Ondulatória.md", slug: "fis-ondulatoria", materia_id: 1 },
  { dir: "Fisica", arquivo: "Quantidade de Movimento.md", slug: "fis-quantidade-de-movimento", materia_id: 1 },
  { dir: "Fisica", arquivo: "Termologia.md", slug: "fis-termologia", materia_id: 1 },
  { dir: "Fisica", arquivo: "Trabalho e Energia.md", slug: "fis-trabalho-e-energia", materia_id: 1 },
  { dir: "Fisica", arquivo: "Óptica.md", slug: "fis-optica", materia_id: 1 },
  { dir: "Quimica", arquivo: "Cinética Química.md", slug: "qui-cinetica-quimica", materia_id: 2 },
  { dir: "Quimica", arquivo: "Eletroquímica.md", slug: "qui-eletroquimica", materia_id: 2 },
  { dir: "Quimica", arquivo: "Equilíbrio Químico.md", slug: "qui-equilibrio-quimico", materia_id: 2 },
  { dir: "Quimica", arquivo: "Estequiometria.md", slug: "qui-estequiometria", materia_id: 2 },
  { dir: "Quimica", arquivo: "Funções Inorgânicas.md", slug: "qui-funcoes-inorganicas", materia_id: 2 },
  { dir: "Quimica", arquivo: "Ligações Químicas.md", slug: "qui-ligacoes-quimicas", materia_id: 2 },
  { dir: "Quimica", arquivo: "Modelos Atômicos.md", slug: "qui-modelos-atomicos", materia_id: 2 },
  { dir: "Quimica", arquivo: "Química Ambiental.md", slug: "qui-quimica-ambiental", materia_id: 2 },
  { dir: "Quimica", arquivo: "Química Orgânica.md", slug: "qui-quimica-organica", materia_id: 2 },
  { dir: "Quimica", arquivo: "Radioatividade.md", slug: "qui-radioatividade", materia_id: 2 },
  { dir: "Quimica", arquivo: "Reações Químicas.md", slug: "qui-reacoes-quimicas", materia_id: 2 },
  { dir: "Quimica", arquivo: "Soluções.md", slug: "qui-solucoes", materia_id: 2 },
  { dir: "Quimica", arquivo: "Tabela Periódica.md", slug: "qui-tabela-periodica", materia_id: 2 },
  { dir: "Quimica", arquivo: "Termoquímica.md", slug: "qui-termoquimica", materia_id: 2 },
  { dir: "2-Matematica", arquivo: "Análise Combinatória.md", slug: "mat-analise-combinatoria", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Conjuntos Numéricos.md", slug: "mat-conjuntos-numericos", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Estatística.md", slug: "mat-estatistica", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Função Afim e Quadrática.md", slug: "mat-funcao-afim-e-quadratica", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Função Exponencial e Logarítmica.md", slug: "mat-funcao-exponencial-e-logaritmica", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Funções.md", slug: "mat-funcoes", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Geometria Analítica.md", slug: "mat-geometria-analitica", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Geometria Espacial.md", slug: "mat-geometria-espacial", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Geometria Plana.md", slug: "mat-geometria-plana", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Grandezas e Medidas.md", slug: "mat-grandezas-e-medidas", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Matrizes e Determinantes.md", slug: "mat-matrizes-e-determinantes", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Porcentagem e Juros.md", slug: "mat-porcentagem-e-juros", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Probabilidade.md", slug: "mat-probabilidade", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Razões e Proporções.md", slug: "mat-razoes-e-proporcoes", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Sequências e Progressões.md", slug: "mat-sequencias-e-progressoes", materia_id: 3 },
  { dir: "2-Matematica", arquivo: "Trigonometria.md", slug: "mat-trigonometria", materia_id: 3 },
];
