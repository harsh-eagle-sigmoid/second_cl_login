"use client";

import { AuthProvider } from "react-oidc-context";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";

// ========== AWS Cognito ==========
const cognitoAuthority = `https://cognito-idp.${process.env.NEXT_PUBLIC_COGNITO_REGION}.amazonaws.com/${process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID}`;
const cognitoMetadataUrl = `${cognitoAuthority}/.well-known/openid-configuration`;

const cognitoConfig = {
  userManagerSettings: {
    authority: cognitoAuthority,
    metadataUrl: cognitoMetadataUrl,
    client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
    redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URI,
    post_logout_redirect_uri: process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI,
    response_type: "code",
    scope: process.env.NEXT_PUBLIC_COGNITO_SCOPE,
    loadUserInfo: true,
  },
};

// ========== Azure AD ==========
const msalConfig = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`,
    redirectUri: process.env.NEXT_PUBLIC_AZURE_REDIRECT_URI,
    postLogoutRedirectUri: process.env.NEXT_PUBLIC_AZURE_LOGOUT_REDIRECT_URI,
  },
};

const pca = new PublicClientApplication(msalConfig);

// ========== MultiAuthProvider ==========
export function MultiAuthProvider({ provider, children }) {
  if (provider === "aws") {
    return <AuthProvider {...cognitoConfig}>{children}</AuthProvider>;
  }

  if (provider === "azure") {
    return <MsalProvider instance={pca}>{children}</MsalProvider>;
  }

  return <>{children}</>;
}
