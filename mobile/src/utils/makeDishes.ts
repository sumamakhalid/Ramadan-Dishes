import type { CatalogueDish, DishForMe } from '@/types/api';

/** More than anyone needs; stops the loop if the server never says it is done. */
const MAX_CALLS = 100;
const MAX_FAILURES = 3;
export const RETRY_WAIT_MS = 20_000;

interface Options {
  make: () => Promise<DishForMe>;
  onDish: (dish: CatalogueDish) => void;
  /** False once the answers changed or the screen is gone. */
  isWanted: () => boolean;
  /** Whether trying again soon can help. */
  canRetry: (error: unknown) => boolean;
  wait?: (ms: number) => Promise<void>;
}

/** Asks for dishes one by one until there are enough. Throws when it has to give up. */
export async function makeDishes({ make, onDish, isWanted, canRetry, wait = pause }: Options): Promise<void> {
  let failures = 0;
  for (let call = 0; call < MAX_CALLS && isWanted(); call++) {
    try {
      const { dish, done } = await make();
      failures = 0;
      if (dish) {
        onDish(dish);
      }
      if (done) {
        return;
      }
    } catch (error) {
      failures++;
      if (!canRetry(error) || failures >= MAX_FAILURES) {
        throw error;
      }
      await wait(RETRY_WAIT_MS);
    }
  }
}

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(() => resolve(), ms));
