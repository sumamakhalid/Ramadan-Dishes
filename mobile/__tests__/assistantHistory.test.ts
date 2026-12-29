import { AssistantTurn, toHistory } from '../src/utils/assistantHistory';

const answered = (id: number, reply = `a${id}`): AssistantTurn => ({
  id,
  question: `q${id}`,
  answer: { reply, dishes: [], remaining: 5 },
});

describe('toHistory', () => {
  it('sends question and answer pairs in order', () => {
    expect(toHistory([answered(1), answered(2)]).map(m => `${m.role}:${m.content}`)).toEqual([
      'user:q1',
      'assistant:a1',
      'user:q2',
      'assistant:a2',
    ]);
  });

  it('leaves out failed and unanswered questions', () => {
    const turns = [answered(1), { id: 2, question: 'q2', error: 'failed' }, { id: 3, question: 'q3' }];
    expect(toHistory(turns).map(m => m.content)).toEqual(['q1', 'a1']);
  });

  it('includes a recipe the assistant wrote, so it can be changed', () => {
    const recipe = {
      name: 'Sushi',
      servings: 2,
      minutes: 40,
      ingredients: [{ amount: '1 cup', name: 'rice' }],
      steps: ['Cook the rice.'],
    };
    const turn = { ...answered(1), answer: { reply: 'Here.', dishes: [], remaining: 5, recipe } };
    expect(toHistory([turn])[1].content).toBe(
      'Here.\nSushi, serves 2, 40 min\nIngredients: 1 cup rice\n1. Cook the rice.',
    );
  });

  it('keeps only the last five pairs and shortens long answers', () => {
    const history = toHistory([1, 2, 3, 4, 5, 6, 7].map(id => answered(id, 'x'.repeat(3000))));
    expect(history).toHaveLength(10);
    expect(history[0].content).toBe('q3');
    expect(history[1].content).toHaveLength(2000);
  });
});
