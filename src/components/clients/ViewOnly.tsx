'use client';
import { createContext, useContext, type ReactNode } from 'react';

/**
 * True for a client's view-only login. Screens use it to hide actions the server would refuse
 * anyway (the proxy and each action enforce it); it never grants anything.
 */
const ViewOnlyContext = createContext(false);

export function ViewOnlyProvider({ viewOnly, children }: { viewOnly: boolean; children: ReactNode }) {
  return <ViewOnlyContext.Provider value={viewOnly}>{children}</ViewOnlyContext.Provider>;
}

export const useViewOnly = () => useContext(ViewOnlyContext);
