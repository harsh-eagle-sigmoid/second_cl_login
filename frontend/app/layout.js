"use client";

import React, { createContext, useContext, useState } from "react";
import { MultiAuthProvider } from "./authenticator";

// Create a context to track which auth provider is active (AWS or Azure)
export const AuthContext = createContext(null);

// Hook to easily access auth provider context
export function useAuthProvider() {
  return useContext(AuthContext);
}

// ✅ Root Layout — wraps the entire frontend app
export default function RootLayout({ children }) {
  const [provider, setProvider] = useState(null);

  return (
    <html lang="en">
      <body>
        <AuthContext.Provider value={{ provider, setProvider }}>
          <MultiAuthProvider provider={provider}>{children}</MultiAuthProvider>
        </AuthContext.Provider>
      </body>
    </html>
  );
}
