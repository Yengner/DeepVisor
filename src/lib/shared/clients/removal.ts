/** Typing the business name back is the confirmation for a permanent delete. Case and spacing are forgiven. */
const squash = (value: string) => value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase();

export const sameBusinessName = (typed: string, name: string) => squash(name) !== '' && squash(typed) === squash(name);
