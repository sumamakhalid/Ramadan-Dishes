import { StorageKeys, storage } from '@/utils/storage';

type AnswerKey = 'interests' | 'aboutYou' | 'personalDetails' | 'setupStep' | 'answersUnsent' | 'preparedFor';

/** Whose answers are in use: a user's id, or 'guest'. */
let owner = 'guest';

export const isGuestOwner = () => owner === 'guest';

export function setAnswerOwner(userId: number | null) {
  owner = userId === null ? 'guest' : String(userId);
}

let changes = 0;
let onChange = () => {};

/** How often answers changed, to notice a change while they are being sent. */
export const changeCount = () => changes;

export const whenAnswersChange = (listener: () => void) => {
  onChange = listener;
};

/** Remembers that the account on the server doesn't have the newest answers yet. Guests have no account. */
export function answersChanged() {
  if (!isGuestOwner()) {
    changes += 1;
    storage.setString(answerKey('answersUnsent'), '1');
    onChange();
  }
}

/** People can share a phone, so each account's answers are stored under its own key. */
export const answerKey = (key: AnswerKey) => `${StorageKeys[key]}.${owner}`;
