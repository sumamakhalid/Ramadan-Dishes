import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/api/endpoints';
import { ApiError } from '@/api/errors';
import { queryKeys } from '@/api/queryKeys';
import { useAboutYouStore } from '@/store/aboutYouStore';
import { useInterestsStore } from '@/store/interestsStore';
import type { CatalogueDish } from '@/types/api';
import { makeDishes } from '@/utils/makeDishes';
import { tasteFrom } from '@/utils/taste';

interface Progress {
  latest?: CatalogueDish;
  ready: number;
  target: number | null;
}

const NOTHING_YET: Progress = { ready: 0, target: null };

/** Has dishes made for someone's answers and adds each one to the app as soon as it is ready. */
export function useDishesForMe() {
  const queryClient = useQueryClient();
  const interests = useInterestsStore(s => s.interests);
  const about = useAboutYouStore(s => s.answers);
  const taste = useMemo(() => tasteFrom(interests, about), [interests, about]);
  const tasteKey = useMemo(() => (taste ? JSON.stringify(taste) : null), [taste]);
  const [making, setMaking] = useState(false);
  const [error, setError] = useState<unknown>(null);
  /** The answers for which this has ended, well or not. */
  const [settledFor, setSettledFor] = useState<string | null>(null);
  const [progress, setProgress] = useState(NOTHING_YET);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setError(null);
    setProgress(NOTHING_YET);
    if (!taste) {
      setMaking(false);
      return;
    }
    let wanted = true;
    let made = false;
    setMaking(true);

    makeDishes({
      make: async () => {
        const answer = await contentApi.makeDishForMe(taste);
        if (wanted) {
          const { dish, ready, target } = answer;
          setProgress(before => ({ latest: dish ?? before.latest, ready, target }));
        }
        return answer;
      },
      isWanted: () => wanted,
      canRetry: e => e instanceof ApiError && ((e.status ?? 0) >= 500 || e.isNetworkError),
      onDish: dish => {
        made = true;
        queryClient.setQueryData<CatalogueDish[]>(queryKeys.catalogue(), (old = []) => [
          ...old.filter(({ id }) => id !== dish.id),
          dish,
        ]);
      },
    })
      .catch(e => wanted && setError(e))
      .finally(() => {
        if (made) {
          queryClient.invalidateQueries({ queryKey: queryKeys.categories() });
          queryClient.invalidateQueries({ queryKey: queryKeys.popular() });
          queryClient.invalidateQueries({ queryKey: queryKeys.ingredients() });
          queryClient.invalidateQueries({ queryKey: queryKeys.catalogue() });
        }
        if (wanted) {
          setMaking(false);
          setSettledFor(tasteKey);
        }
      });

    return () => {
      wanted = false;
    };
  }, [taste, tasteKey, attempt, queryClient]);

  const retry = useCallback(() => setAttempt(n => n + 1), []);
  return { making, error, retry, tasteKey, settledFor, progress };
}
