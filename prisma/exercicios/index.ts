import type { ExercicioComCodigo, ExercicioSeed } from "./tipos";
import { fisica } from "./fisica";
import { quimica } from "./quimica";
import { matematica } from "./matematica";
import { CONTEUDO } from "../conteudo";

export const EXERCICIOS: ExercicioComCodigo[] = [
  ...fisica,
  ...quimica,
  ...matematica,
].map((item) => ({
  ...item,
  codigo: `${item.aulaSlug}-${item.numero}`,
}));

export function validarExercicios(exercicios: ExercicioComCodigo[] = EXERCICIOS) {
  const slugs = new Set(CONTEUDO.map((item) => item.slug));
  const codigos = new Set<string>();
  const porAula = new Map<string, number>();

  for (const exercicio of exercicios) {
    if (!slugs.has(exercicio.aulaSlug)) {
      throw new Error(`Exercício com aula desconhecida: ${exercicio.aulaSlug}`);
    }
    if (codigos.has(exercicio.codigo)) {
      throw new Error(`Código de exercício duplicado: ${exercicio.codigo}`);
    }
    codigos.add(exercicio.codigo);

    if (![1, 2].includes(exercicio.numero)) {
      throw new Error(`Número inválido em ${exercicio.codigo}: ${exercicio.numero}`);
    }
    if (exercicio.alternativas.length !== 4) {
      throw new Error(`${exercicio.codigo} precisa ter exatamente 4 alternativas.`);
    }
    if (new Set(exercicio.alternativas).size !== 4) {
      throw new Error(`${exercicio.codigo} tem alternativas repetidas.`);
    }
    if (!Number.isInteger(exercicio.correta) || exercicio.correta < 0 || exercicio.correta > 3) {
      throw new Error(`${exercicio.codigo} tem índice de resposta correta inválido.`);
    }
    if (!exercicio.enunciado.trim() || !exercicio.explicacao.trim()) {
      throw new Error(`${exercicio.codigo} está sem enunciado ou explicação.`);
    }

    porAula.set(exercicio.aulaSlug, (porAula.get(exercicio.aulaSlug) ?? 0) + 1);
  }

  for (const item of CONTEUDO) {
    const total = porAula.get(item.slug) ?? 0;
    if (total !== 2) {
      throw new Error(`A aula ${item.slug} deveria ter 2 exercícios, mas tem ${total}.`);
    }
  }

  return exercicios;
}

// Falha cedo, antes de qualquer escrita no banco.
validarExercicios();

export type { ExercicioSeed };
