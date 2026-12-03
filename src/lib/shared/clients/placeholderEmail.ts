/**
 * A link made without an email still needs a sign-in identity. It sits under example.com, which is
 * reserved for this: every email system accepts the address and no mail can ever reach anyone.
 */
export const PLACEHOLDER_DOMAIN = 'clients.example.com';
export const isPlaceholderEmail = (value: string | null | undefined) => Boolean(value?.toLowerCase().endsWith(`@${PLACEHOLDER_DOMAIN}`));
