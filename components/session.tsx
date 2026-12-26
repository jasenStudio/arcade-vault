"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type User = { name: string } | null; // name: mayúsculas, máx. 10

type Session = { user: User; setUser: (user: User) => void };

const SessionContext = createContext<Session | null>(null);

// Sesión mock en memoria: se pierde al recargar.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  return <SessionContext value={{ user, setUser }}>{children}</SessionContext>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession requiere <SessionProvider>");
  return session;
}
