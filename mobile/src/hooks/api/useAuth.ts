import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi, profileApi } from '@/api/endpoints';
import { queryKeys } from '@/api/queryKeys';
import { useAuthStore } from '@/store/authStore';
import type { LoginInput, RegisterInput, ResetPasswordInput, UpdateProfileInput } from '@/types/api';

export const useLogin = () => useMutation({ mutationFn: (input: LoginInput) => useAuthStore.getState().login(input) });

export const useRegister = () =>
  useMutation({
    mutationFn: (input: RegisterInput) => useAuthStore.getState().register(input),
  });

export const useGoogleLogin = () =>
  useMutation({ mutationFn: (idToken: string) => useAuthStore.getState().googleLogin(idToken) });

export const useForgotPassword = () => useMutation({ mutationFn: (email: string) => authApi.forgotPassword(email) });

export const useResetPassword = () =>
  useMutation({ mutationFn: (input: ResetPasswordInput) => authApi.resetPassword(input) });

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profileApi.updateProfile(input),
    onSuccess: user => {
      useAuthStore.getState().setUser(user);
      queryClient.setQueryData(queryKeys.me, user);
    },
  });
}
