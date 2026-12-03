import { expect, it } from 'vitest';
import { sameBusinessName } from './removal';

it('accepts the name with different case or spacing', () => {
  expect(sameBusinessName('  alexa  styles salon ', 'Alexa Styles Salon')).toBe(true);
});
it('refuses another name, a partial name and an empty one', () => {
  expect(sameBusinessName('Alexa Style', 'Alexa Styles Salon')).toBe(false);
  expect(sameBusinessName('', '')).toBe(false);
});
