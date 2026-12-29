import type { AssistantAnswer, AssistantMessage, AssistantRecipe } from '@/types/api';

/** One question and, once it arrives, its answer or the reason it failed. */
export interface AssistantTurn {
  id: number;
  question: string;
  answer?: AssistantAnswer;
  error?: string;
}

/** The server accepts at most this many earlier question-and-answer pairs. */
const MAX_PAIRS = 5;
const MAX_CONTENT = 2000;

/** Lets someone ask about the recipe, such as "make it for six". */
const recipeText = (recipe: AssistantRecipe) =>
  [
    `${recipe.name}, serves ${recipe.servings}, ${recipe.minutes} min`,
    `Ingredients: ${recipe.ingredients.map(item => `${item.amount} ${item.name}`.trim()).join(', ')}`,
    ...recipe.steps.map((step, index) => `${index + 1}. ${step}`),
  ].join('\n');

const answerText = ({ reply, recipe }: AssistantAnswer) =>
  (recipe ? `${reply}\n${recipeText(recipe)}` : reply).slice(0, MAX_CONTENT);

/** Earlier answered turns as question/answer pairs; failed questions are left out. */
export function toHistory(turns: AssistantTurn[]): AssistantMessage[] {
  return turns
    .filter(turn => turn.answer)
    .slice(-MAX_PAIRS)
    .flatMap(turn => [
      { role: 'user' as const, content: turn.question },
      { role: 'assistant' as const, content: answerText(turn.answer!) },
    ]);
}
