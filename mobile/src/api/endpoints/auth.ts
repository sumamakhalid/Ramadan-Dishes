import { request, requestWithMessage } from '../client';
import type { AuthPayload, LoginInput, RegisterInput, ResetPasswordInput } from '@/types/api';

export const login = (input: LoginInput) =>
  request<AuthPayload>({ method: 'POST', url: '/auth/login', data: { ...input, device_name: 'mobile' } });

export const register = (input: RegisterInput) =>
  request<AuthPayload>({ method: 'POST', url: '/auth/register', data: { ...input, device_name: 'mobile' } });

export const googleLogin = (idToken: string) =>
  request<AuthPayload>({
    method: 'POST',
    url: '/auth/google',
    data: { id_token: idToken, device_name: 'mobile' },
  });

export const forgotPassword = (email: string) =>
  requestWithMessage<null>({ method: 'POST', url: '/auth/forgot-password', data: { email } });

export const resetPassword = (input: ResetPasswordInput) =>
  requestWithMessage<null>({ method: 'POST', url: '/auth/reset-password', data: input });

export const logout = () => request<null>({ method: 'POST', url: '/auth/logout' });
