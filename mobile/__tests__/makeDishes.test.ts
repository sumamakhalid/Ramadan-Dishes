import type { CatalogueDish } from '../src/types/api';
import { makeDishes } from '../src/utils/makeDishes';
import { tasteFrom } from '../src/utils/taste';

const dish = (id: number) => ({ id } as CatalogueDish);
const base = { isWanted: () => true, canRetry: () => true, wait: () => Promise.resolve() };

describe('tasteFrom', () => {
  it('sends food answers but not the nationality', () => {
    const about = { region: 'europe', nationality: 'PK', foods: ['pasta'], diet: 'veg' as const };
    expect(tasteFrom(['cuisine:italian', 'style:quick'], about)).toEqual({
      cuisines: ['italian'],
      foods: ['pasta'],
      styles: ['quick'],
      vegetarian: true,
      region: 'europe',
    });
  });

  it('needs a country', () => {
    expect(tasteFrom(['style:quick'], { foods: ['pasta'] })).toBeNull();
  });
});

describe('makeDishes', () => {
  it('collects dishes until the server is done, trying again after a busy moment', async () => {
    const make = jest
      .fn()
      .mockResolvedValueOnce({ dish: dish(1), done: false })
      .mockRejectedValueOnce(new Error('busy'))
      .mockResolvedValueOnce({ dish: dish(2), done: false })
      .mockResolvedValueOnce({ dish: null, done: true });
    const onDish = jest.fn();
    await makeDishes({ ...base, make, onDish });
    expect(onDish.mock.calls.map(([d]) => d.id)).toEqual([1, 2]);
    expect(make).toHaveBeenCalledTimes(4);
  });

  it('gives up at the daily limit and after repeated failures', async () => {
    const make = jest.fn().mockRejectedValue(new Error('no'));
    await expect(makeDishes({ ...base, make, onDish: jest.fn(), canRetry: () => false })).rejects.toThrow('no');
    expect(make).toHaveBeenCalledTimes(1);
    await expect(makeDishes({ ...base, make, onDish: jest.fn() })).rejects.toThrow('no');
    expect(make).toHaveBeenCalledTimes(4);
  });

  it('stops when the answers change', async () => {
    let wanted = true;
    const make = jest.fn().mockResolvedValue({ dish: dish(1), done: false });
    await makeDishes({ ...base, make, onDish: () => (wanted = false), isWanted: () => wanted });
    expect(make).toHaveBeenCalledTimes(1);
  });
});
