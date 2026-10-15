# Matrizes e Determinantes

## O que é

Matrizes são tabelas de números organizadas em linhas e colunas; o determinante é um valor calculado a partir de uma matriz quadrada. No ENEM, aparecem como ferramenta de organização de dados (tabelas) e no cálculo de áreas e na resolução de sistemas.

## Conceitos

- **Matriz A(m×n):** m linhas e n colunas. Elemento aᵢⱼ (linha i, coluna j).
- **Matriz quadrada:** mesmo número de linhas e colunas.
- **Matriz identidade (I):** 1 na diagonal principal, 0 no resto. A·I = A.
- **Matriz transposta (Aᵀ):** troca linhas por colunas.
- **Igualdade de matrizes:** iguais quando os elementos correspondentes são iguais.

## Operações

- **Soma/subtração:** elemento a elemento (mesmas dimensões).
- **Multiplicação por número:** multiplica cada elemento.
- **Multiplicação de matrizes:** só existe se o nº de colunas da primeira = nº de linhas da segunda. A(m×n) × B(n×p) = C(m×p). Cada elemento cᵢⱼ = soma dos produtos linha × coluna.
- **Potência:** A² = A·A.

## Determinantes

- **2×2:** det = ad - bc (diagonal principal menos a secundária).
- **3×3:** regra de Sarrus (repetir as duas primeiras colunas; somar produtos das diagonais "descendentes" e subtrair as "ascendentes").
- **Propriedades:** determinante de matriz com linha nula ou linhas proporcionais = 0.

## Sistema linear

- Escrever sistema como A·X = B.
- **Regra de Cramer:** x = det(Ax)/det(A) — cada incógnita divide o determinante com a coluna trocada.
- **Discussão:** det ≠ 0 → sistema possível e determinado (SPD); det = 0 → indeterminado ou impossível.

## Como cai no ENEM

- Organizar dados (tabelas) como matrizes e fazer somas/produtos.
- Calcular determinantes 2×2 e 3×3.
- Usar determinante para achar **área de triângulo** (A = |det|/2) e verificar pontos colineares.
- Sistemas lineares 2×2 ou 3×3 (raramente 3×3) em problemas de custo, produção, misturas.

## Pontos de atenção

- Na multiplicação de matrizes, **linha × coluna** (e a ordem importa: A·B ≠ B·A).
- Verifique as dimensões antes de multiplicar.
- Área do triângulo usa determinante de coordenadas (módulo, dividido por 2).
- Em Cramer, confira que det(A) ≠ 0.
