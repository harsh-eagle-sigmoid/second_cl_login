"use client";

import { createContext, useContext, useState } from "react";

// Create the context
const AuthContext = createContext();

// Provider wrapper
export function AuthProviderContextProvider({ children }) {
  const [provider, setProvider] = useState(null);

  return (
    <AuthContext.Provider value={{ provider, setProvider }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for easy usage
export function useAuthProvider() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthProvider must be used inside AuthProviderContextProvider");
  }
  return context;
}
