"use client";

import { AuthProvider } from "react-oidc-context";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import React, { useEffect, useState } from "react";

// ===== AWS Cognito Config =====
const COGNITO_REGION = process.env.NEXT_PUBLIC_COGNITO_REGION;
const COGNITO_USER_POOL_ID = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;
const COGNITO_CLIENT_ID = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
const COGNITO_REDIRECT_URI = process.env.NEXT_PUBLIC_REDIRECT_URI;
const COGNITO_LOGOUT_URI = process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI;

const awsConfig = {
  authority: `https://cognito-idp.${COGNITO_REGION}.amazonaws.com/${COGNITO_USER_POOL_ID}`,
  client_id: COGNITO_CLIENT_ID,
  redirect_uri: COGNITO_REDIRECT_URI,
  post_logout_redirect_uri: COGNITO_LOGOUT_URI,
  response_type: "code",
  scope: "openid email profile",
  loadUserInfo: true,
};

// ===== Azure AD Config =====
const msalConfig = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`,
    redirectUri: process.env.NEXT_PUBLIC_AZURE_REDIRECT_URI,
    postLogoutRedirectUri: process.env.NEXT_PUBLIC_AZURE_LOGOUT_REDIRECT_URI,
  },
  cache: { cacheLocation: "localStorage" },
};

let pca = null;
if (typeof window !== "undefined") {
  pca = new PublicClientApplication(msalConfig);
  pca.initialize().then(() => console.log("✅ MSAL initialized successfully"));
}

// ===== MultiAuth Wrapper =====
export function MultiAuthProvider({ provider, children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (pca) {
      pca.initialize().then(() => setReady(true));
    }
  }, []);

  if (provider === "aws") {
    return <AuthProvider {...awsConfig}>{children}</AuthProvider>;
  }

  if (provider === "azure") {
    if (!pca || !ready) return <p>Loading Azure Authentication...</p>;
    return <MsalProvider instance={pca}>{children}</MsalProvider>;
  }

  return <>{children}</>;
}
