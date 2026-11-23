import { createContext, useContext, useEffect, useState } from "react";
import { getValidSession, loginAs, logout as clearSession } from "./auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const session = getValidSession();
    setUser(session?.name ?? null);
    setReady(true);
  }, []);

  const login = (name) => {
    const result = loginAs(name);
    if (result.ok) setUser(result.name);
    return result;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, ready, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
