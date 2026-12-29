import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/errors';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { GoogleSignInError, getGoogleIdToken } from '@/utils/googleAuth';

/**
 * "Continue with Google": native account picker → ID token → POST /auth/google.
 * Cancelling is silent; other failures show a toast.
 */
export function useGoogleSignIn() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const signIn = useCallback(async () => {
    setLoading(true);
    try {
      const idToken = await getGoogleIdToken();
      if (!idToken) {
        return; // cancelled
      }
      const user = await useAuthStore.getState().googleLogin(idToken);
      toast.success(t('auth.welcomeUser', { name: user.name }));
    } catch (error) {
      if (error instanceof GoogleSignInError) {
        toast.error(t(error.messageKey));
      } else if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error(t('errors.googleFailed'));
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  return { signIn, loading };
}
