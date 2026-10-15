# Análise Combinatória

## O que é

Análise combinatória estuda a **contagem** de possibilidades: de quantas formas é possível organizar, escolher ou ordenar elementos. No ENEM, aparece em problemas práticos (senhas, placas de carro, comissões, caminhos, códigos), sempre exigindo a escolha correta entre **princípio multiplicativo, arranjo, combinação e permutação**.

## Princípio fundamental da contagem (PFC)

Se um evento tem n₁ opções e, depois dele, outro tem n₂ opções (independentes), o total é n₁ × n₂ × n₃ × ...

**Exemplo:** 3 calças e 4 camisas → 3 × 4 = 12 combinações.

> Chave: quando a ordem de escolha **produz resultados diferentes** ou os passos são sequenciais, multiplique.

## Permutação

**Ordenar todos os elementos:** P(n) = n!

- **Exemplo:** anagramas de "AMOR" → 4! = 24.
- **Com repetição:** divide pelos fatoriais das repetidas. Ex.: "BANANA" → 6!/(3!·2!)... (A repete 3x, N repete 2x).
- **Circular:** P(n) = (n - 1)!.

## Arranjo

**Ordenar k elementos escolhidos entre n, importando a ordem:** A(n,k) = n!/(n-k)!

- **Exemplo:** senhas de 3 dígitos distintos de 5 → A(5,3) = 60.

## Combinação

**Escolher k elementos entre n, sem importar a ordem:** C(n,k) = n!/(k!·(n-k)!)

- **Exemplo:** comissão de 3 pessoas dentre 7 → C(7,3) = 35.

## Como decidir (o passo decisivo)

1. **Importa a ordem?**
   - Sim → arranjo (escolhe e ordena) ou permutação (usa todos).
   - Não → combinação.
2. **Usa todos os elementos?** Sim → permutação; Não → arranjo ou combinação.
3. **Permite repetição?** Com repetição, use o PFC com a mesma quantidade de opções em cada posição.

## Como cai no ENEM

- Senhas, códigos e placas (PFC e arranjo com repetição).
- Formação de comissões, times e grupos (combinação).
- Anagramas (permutação).
- Contagem de caminhos em um mapa (combinações de passos).
- Problemas com restrições (ex.: "na primeira posição só pode ser...", "um elemento fica fixo").

## Pontos de atenção

- Pergunte sempre: **a ordem importa?**
- Calma com fatoriais grandes: simplifique (ex.: 7! = 5040, mas C(7,3) = 7·6·5/3!).
- Restrições mudam tudo: analise-as primeiro (ex.: vogais juntas, letra fixa, posição obrigatória).
