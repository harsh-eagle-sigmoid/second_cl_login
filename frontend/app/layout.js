"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import "./globals.css";
import { AuthProvider } from "react-oidc-context";
import { MsalProvider } from "@azure/msal-react";
import { PublicClientApplication } from "@azure/msal-browser";

// ---------------- Auth Provider Context ----------------
const AuthContext = createContext(null);
export const useAuthProvider = () => useContext(AuthContext);

export function AuthProviderContextProvider({ children }) {
  const [provider, setProviderState] = useState(() => {
    try {
      return typeof window !== "undefined" ? localStorage.getItem("auth_provider") : null;
    } catch {
      return null;
    }
  });

  const setProvider = (p) => {
    try {
      if (p) localStorage.setItem("auth_provider", p);
      else localStorage.removeItem("auth_provider");
    } catch {}
    setProviderState(p);
  };

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "auth_provider") setProviderState(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <AuthContext.Provider value={{ provider, setProvider }}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------------- AWS OIDC Config ----------------
const AWS_OIDC = {
  authority: `https://cognito-idp.${process.env.NEXT_PUBLIC_COGNITO_REGION}.amazonaws.com/${process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID}`,
  client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
  redirect_uri:
    typeof window !== "undefined"
      ? process.env.NEXT_PUBLIC_REDIRECT_URI ?? window.location.origin
      : "",
  post_logout_redirect_uri:
    typeof window !== "undefined"
      ? process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI ?? window.location.origin
      : "",
  response_type: "code",
  scope: process.env.NEXT_PUBLIC_COGNITO_SCOPE ?? "openid email profile",
  loadUserInfo: true,
};

// ---------------- Azure MSAL Config ----------------
const msalConfig = {
  auth: {
    clientId: "f93c1aaa-8074-43d6-bd7e-6f10935faf55",
    authority: "https://login.microsoftonline.com/59f995ec-a4cf-4f58-aa70-b6a8f4764c1c/v2.0",
    redirectUri: "http://localhost:3000",
    postLogoutRedirectUri: "http://localhost:3000",
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};

// ---------------- Async MSAL Initialization ----------------
function useMsalInstance() {
  const [instance, setInstance] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const pca = new PublicClientApplication(msalConfig);

    pca.initialize().then(() => {
      console.log("✅ MSAL instance initialized");
      setInstance(pca);
    });
  }, []);

  return instance;
}

// ---------------- Root Layout ----------------
export default function RootLayout({ children }) {
  const msalInstance = useMsalInstance();

  return (
    <html lang="en">
      <head>
        {/* ✅ FIX: Use CDN CSS instead of JS (no CORS issues) */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
          integrity="sha512-1ycn6Ica999/zD5Rz+M3eE5i6Nn8Qzv5TtN0I6D1S1d3AbyDvu1RtXhMzP9GxhtTzJ+kjWkJp4B1m1d5+1TPAw=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        <title>Cloud Portal</title>
      </head>
      <body className="bg-gray-950 text-white antialiased min-h-screen">
        <AuthProviderContextProvider>
          {msalInstance ? (
            <MsalProvider instance={msalInstance}>
              <AuthProvider {...AWS_OIDC}>{children}</AuthProvider>
            </MsalProvider>
          ) : (
            <div className="text-center p-10">Initializing authentication...</div>
          )}
        </AuthProviderContextProvider>
      </body>
    </html>
  );
}
