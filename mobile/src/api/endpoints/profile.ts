import { request } from '../client';
import type { SavedAnswers, UpdateProfileInput, User } from '@/types/api';

export const getMe = () => request<User>({ method: 'GET', url: '/me' });

/** Keeps the answers in the account, for when someone logs in on another phone. */
export const saveAnswers = (answers: SavedAnswers) =>
  request<null>({ method: 'PUT', url: '/me/answers', data: answers });

/** Permanently deletes the signed-in user's account and data. */
export const deleteAccount = () => request<null>({ method: 'DELETE', url: '/me' });

/**
 * PHP only parses multipart bodies on POST, so uploads go as POST + _method=PUT.
 * Plain changes are sent as JSON PUT.
 */
export function updateProfile(input: UpdateProfileInput) {
  if (!input.avatar) {
    return request<User>({ method: 'PUT', url: '/me', data: input });
  }

  const form = new FormData();
  form.append('_method', 'PUT');
  if (input.name !== undefined) {
    form.append('name', input.name);
  }
  // React Native's FormData accepts { uri, name, type } file descriptors.
  form.append('avatar', input.avatar as unknown as Blob);

  return request<User>({
    method: 'POST',
    url: '/me',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}
