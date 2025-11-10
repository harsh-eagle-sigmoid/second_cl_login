"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import "./globals.css"; // Tailwind styles
import { AuthProvider } from "react-oidc-context";
import { MsalProvider } from "@azure/msal-react";
import { PublicClientApplication } from "@azure/msal-browser";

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
    } catch (e) {}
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

// ---------- AWS OIDC config ----------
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

// ---------- Azure MSAL config ----------
const msalConfig = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID || "",
    authority: process.env.NEXT_PUBLIC_AZURE_TENANT_ID
      ? `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`
      : "https://login.microsoftonline.com/common",
    redirectUri:
      typeof window !== "undefined"
        ? process.env.NEXT_PUBLIC_AZURE_REDIRECT_URI ?? `${window.location.origin}/azure-redirect`
        : "",
    postLogoutRedirectUri:
      typeof window !== "undefined"
        ? process.env.NEXT_PUBLIC_AZURE_LOGOUT_REDIRECT_URI ?? window.location.origin
        : "",
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};

// Only construct MSAL in browser
let msalInstance = null;
if (typeof window !== "undefined") {
  try {
    msalInstance = new PublicClientApplication(msalConfig);
    console.log("✅ MSAL instance created");
  } catch (e) {
    console.error("❌ msal init error:", e);
  }
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* ✅ Tailwind & Font Awesome Integration */}
        <script
          src="https://kit.fontawesome.com/a076d05399.js"
          crossOrigin="anonymous"
          async
        ></script>
        <title>Cloud Portal</title>
      </head>
      <body className="bg-gray-950 text-white antialiased min-h-screen">
        <AuthProviderContextProvider>
          {msalInstance ? (
            <MsalProvider instance={msalInstance}>
              <AuthProvider {...AWS_OIDC}>{children}</AuthProvider>
            </MsalProvider>
          ) : (
            <AuthProvider {...AWS_OIDC}>{children}</AuthProvider>
          )}
        </AuthProviderContextProvider>
      </body>
    </html>
  );
}
