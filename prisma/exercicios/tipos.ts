export type ExercicioSeed = {
  /** Slug da aula no manifesto de conteúdo (prisma/conteudo.ts). */
  aulaSlug: string;
  /** 1 ou 2: identifica a questão dentro da aula. */
  numero: 1 | 2;
  enunciado: string;
  alternativas: string[];
  /** Índice da alternativa correta em `alternativas` (0 a 3). */
  correta: number;
  explicacao: string;
};

export type ExercicioComCodigo = ExercicioSeed & {
  codigo: string;
};
