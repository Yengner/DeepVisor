/** `viewer`: a client given read-only access to their own business through a sign-in link. */
export type BusinessRole = 'owner' | 'admin' | 'member' | 'viewer';

/** Owners and admins manage a business: its Meta connection, ad account and settings. */
export function canManageBusiness(role: BusinessRole): boolean {
  return role === 'owner' || role === 'admin';
}

/** A read-only client login: sees its business, changes nothing. */
export function isViewer(role: BusinessRole): boolean {
  return role === 'viewer';
}
