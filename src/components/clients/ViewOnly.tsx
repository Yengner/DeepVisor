'use client';
import { createContext, useContext, type ReactNode } from 'react';

/**
 * Shell facts screens need without prop drilling. `viewOnly` is true for a client's view-only
 * login: screens hide actions the server would refuse anyway (the proxy and each action enforce
 * it), so it never grants anything. `showTeam` shows "Your team" on client businesses.
 */
const ShellContext = createContext({ viewOnly: false, showTeam: false });

export function ViewOnlyProvider({ viewOnly, showTeam = false, children }: { viewOnly: boolean; showTeam?: boolean; children: ReactNode }) {
  return <ShellContext.Provider value={{ viewOnly, showTeam }}>{children}</ShellContext.Provider>;
}

export const useViewOnly = () => useContext(ShellContext).viewOnly;
export const useShowTeam = () => useContext(ShellContext).showTeam;
