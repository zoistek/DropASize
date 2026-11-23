import { Draft, initialDraft, stepError, toMetric } from '../onboarding';
import { checkCode, checkEmail, checkPassword } from '../validate';

const d = (p: Partial<Draft>): Draft => ({ ...initialDraft, ...p });

describe('onboarding steps', () => {
  it('needs a name and a sex', () => {
    expect(stepError('name', d({ name: '  ' }))).toBe('errors.name');
    expect(stepError('name', d({ name: 'Asha' }))).toBeNull();
    expect(stepError('sex', d({}))).toBe('errors.choose');
    expect(stepError('sex', d({ sex: 'female' }))).toBeNull();
  });
  it('accepts adults only, whole years', () => {
    expect(stepError('age', d({ age: '17' }))).toBe('errors.age');
    expect(stepError('age', d({ age: '18' }))).toBeNull();
    expect(stepError('age', d({ age: '100' }))).toBeNull();
    expect(stepError('age', d({ age: '30.5' }))).toBe('errors.age');
    expect(stepError('age', d({ age: '' }))).toBe('errors.age');
  });
  it('checks height in cm and ft/in', () => {
    expect(stepError('height', d({ heightCm: '119' }))).toBe('errors.height');
    expect(stepError('height', d({ heightCm: '165' }))).toBeNull();
    expect(stepError('height', d({ heightUnit: 'ft', ft: '5', inch: '' }))).toBeNull(); // 152 cm
    expect(stepError('height', d({ heightUnit: 'ft', ft: '', inch: '6' }))).toBe('errors.height');
  });
  it('keeps the goal healthy and below the current weight', () => {
    const base = { heightCm: '165', weight: '80' };
    expect(stepError('weight', d({ ...base, goal: '65' }))).toBeNull();
    expect(stepError('weight', d({ ...base, goal: '50' }))).toBe('errors.goalLow'); // min 51 kg at 165 cm
    expect(stepError('weight', d({ ...base, goal: '85' }))).toBe('errors.goalHigh');
    expect(stepError('weight', d({ ...base, weight: '400', goal: '65' }))).toBe('errors.weight');
  });
  it('stores everything in cm and kg', () => {
    expect(toMetric(d({ heightUnit: 'ft', ft: '5', inch: '6', weightUnit: 'lb', weight: '176', goal: '150', age: '40' }))).toEqual({
      age: 40,
      heightCm: 168,
      weightKg: 79.8,
      goalKg: 68,
    });
  });
  it('needs the four required consents; emails are optional', () => {
    expect(stepError('consent', d({ c1: true, c2: true, c3: true }))).toBe('errors.consent');
    expect(stepError('consent', d({ c1: true, c2: true, c3: true, c5: true }))).toBeNull();
  });
});

describe('auth input checks', () => {
  it('matches the Android rules', () => {
    expect(checkEmail('a@b.co')).toBeNull();
    expect(checkEmail('a@b')).toBe('errors.email');
    expect(checkPassword('12345')).toBe('errors.password');
    expect(checkPassword('123456')).toBeNull();
    expect(checkCode('12345')).toBe('errors.code');
    expect(checkCode('123456')).toBeNull();
    expect(checkCode('12345678901')).toBe('errors.code');
  });
});
