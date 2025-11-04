"use client";

import { AuthProvider } from "react-oidc-context";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import React, { useEffect, useState } from "react";

// ===== AWS Cognito Configuration =====
const COGNITO_REGION = process.env.NEXT_PUBLIC_COGNITO_REGION;
const COGNITO_USER_POOL_ID = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
const COGNITO_CLIENT_ID = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
const COGNITO_REDIRECT_URI = process.env.NEXT_PUBLIC_REDIRECT_URI;
const COGNITO_LOGOUT_URI = process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI;
const COGNITO_SCOPE = process.env.NEXT_PUBLIC_COGNITO_SCOPE || "openid email profile";

// Cognito uses the OIDC discovery URL (not hosted UI)
const cognitoAuthority = `https://cognito-idp.${COGNITO_REGION}.amazonaws.com/${COGNITO_USER_POOL_ID}`;

const awsConfig = {
  authority: cognitoAuthority,
  client_id: COGNITO_CLIENT_ID,
  redirect_uri: COGNITO_REDIRECT_URI,
  post_logout_redirect_uri: COGNITO_LOGOUT_URI,
  response_type: "code",
  scope: COGNITO_SCOPE,
  loadUserInfo: true,
  extraQueryParams: { prompt: "login" },
};

// ===== Azure AD Configuration =====
const msalConfig = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`,
    redirectUri: process.env.NEXT_PUBLIC_AZURE_REDIRECT_URI,
    postLogoutRedirectUri: process.env.NEXT_PUBLIC_AZURE_LOGOUT_REDIRECT_URI,
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};

// ✅ Initialize Azure MSAL only in browser
let pca = null;

if (typeof window !== "undefined") {
  pca = new PublicClientApplication(msalConfig);

  // Proper initialization (resolves the “uninitialized” error)
  pca.initialize()
    .then(() => console.log("✅ MSAL initialized successfully"))
    .catch((err) => console.error("MSAL init error:", err));
}

// ===== MultiAuthProvider Wrapper =====
export function MultiAuthProvider({ provider, children }) {
  const [isMsalReady, setMsalReady] = useState(false);

  // Ensure MSAL initialized before use
  useEffect(() => {
    if (pca) {
      pca.initialize()
        .then(() => setMsalReady(true))
        .catch((err) => console.error("MSAL initialization failed:", err));
    }
  }, []);

  if (provider === "aws") {
    return <AuthProvider {...awsConfig}>{children}</AuthProvider>;
  }

  if (provider === "azure") {
    if (!pca || !isMsalReady) return <p>Loading Azure authentication...</p>;
    return <MsalProvider instance={pca}>{children}</MsalProvider>;
  }

  return <>{children}</>;
}
