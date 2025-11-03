"use client";

import { createContext, useContext, useState } from "react";
import { MultiAuthProvider } from "./authenticator";

export const ProviderContext = createContext();

export default function RootLayout({ children }) {
  const [provider, setProvider] = useState("aws");

  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", margin: 20 }}>
        <div style={{ marginBottom: 20 }}>
          <button onClick={() => setProvider("aws")}>Use AWS Cognito</button>
          <button onClick={() => setProvider("azure")} style={{ marginLeft: 10 }}>
            Use Azure AD
          </button>
        </div>

        <ProviderContext.Provider value={{ provider, setProvider }}>
          <MultiAuthProvider provider={provider}>{children}</MultiAuthProvider>
        </ProviderContext.Provider>
      </body>
    </html>
  );
}

export const useAuthProvider = () => useContext(ProviderContext);
