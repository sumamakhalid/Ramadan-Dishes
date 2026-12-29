const mockSaved: Record<string, string> = {};
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (key: string) => mockSaved[key] ?? null,
    setItem: async (key: string, value: string) => {
      mockSaved[key] = value;
    },
  },
}));

import en from '../src/i18n/locales/en.json';
import { usePersonalDetailsStore } from '../src/store/personalDetailsStore';
import {
  ageFrom,
  cleanDetails,
  createDetailsSchema,
  formatBirthDate,
  GENDERS,
  NO_DETAILS,
} from '../src/utils/personalDetails';

const schema = createDetailsSchema(((key: string) => key) as never);
const valid = (change: object) => schema.safeParse({ ...NO_DETAILS, ...change }).success;

const reopen = async () => {
  usePersonalDetailsStore.setState({ details: NO_DETAILS });
  await usePersonalDetailsStore.getState().hydrate();
  return usePersonalDetailsStore.getState();
};

describe('personal details', () => {
  it('are remembered', async () => {
    usePersonalDetailsStore.getState().save(NO_DETAILS);
    expect(await reopen()).toMatchObject({ details: NO_DETAILS });

    const details = {
      name: 'Test Cook',
      gender: 'female',
      birthDate: '05/03/1995',
      email: 'cook@example.com',
      phone: '+92 300 0000000',
    };
    usePersonalDetailsStore.getState().save(details);
    expect((await reopen()).details).toEqual(details);
  });

  it('may all be left empty', () => {
    expect(valid({})).toBe(true);
  });

  it('checks what is filled in', () => {
    expect(['05/03/1995', '29/02/2000'].every(birthDate => valid({ birthDate }))).toBe(true);
    for (const birthDate of [
      '31/02/1995',
      '29/02/2001',
      '13/13/1995',
      '5/3/1995',
      '05/03/95',
      '01/01/1800',
      '01/01/2999',
    ]) {
      expect(valid({ birthDate })).toBe(false);
    }
    expect(['cook@example.com', ' cook@example.com '].every(email => valid({ email }))).toBe(true);
    expect(['cook', 'cook@', '@example.com'].some(email => valid({ email }))).toBe(false);
    expect(['03000000000', '+92 300 000-0000', '(021) 1234567'].every(phone => valid({ phone }))).toBe(true);
    expect(['12345', 'phone', '1234567890123456', '++923000000000'].some(phone => valid({ phone }))).toBe(false);
    expect(valid({ gender: 'unknown' })).toBe(false);
  });

  it('adds the slashes while typing and allows deleting', () => {
    expect(['0', '05', '050', '05/03', '05/031', '05/03/19957'].map(formatBirthDate)).toEqual([
      '0',
      '05',
      '05/0',
      '05/03',
      '05/03/1',
      '05/03/1995',
    ]);
  });

  it('works out the age around a birthday', () => {
    expect(ageFrom('24/12/2013', new Date(2026, 11, 23))).toBe(12);
    expect(ageFrom('24/12/2013', new Date(2026, 11, 24))).toBe(13);
  });

  it('ignores damaged saved data', () => {
    expect(cleanDetails('broken')).toEqual(NO_DETAILS);
    expect(cleanDetails({ name: 5, gender: 'x', birthDate: '05/03/1995' })).toEqual({
      ...NO_DETAILS,
      birthDate: '05/03/1995',
    });
  });

  it('has a label for every gender', () => {
    expect(Object.keys(en.details.genders)).toEqual([...GENDERS]);
  });
});
