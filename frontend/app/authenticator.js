"use client";

import { AuthProvider } from "react-oidc-context";

const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;
const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI;
const logoutRedirectUri = process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI;
const scope = process.env.NEXT_PUBLIC_COGNITO_SCOPE;
const region = process.env.NEXT_PUBLIC_COGNITO_REGION;
const userPoolId = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID;

// ✅ Construct the OIDC authority URL for Cognito user pool
const oidcConfig = {
  authority: `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`,
  client_id: clientId,
  redirect_uri: redirectUri,
  post_logout_redirect_uri: logoutRedirectUri,
  response_type: "code", // Using OAuth 2.0 Authorization Code Flow
  scope: scope || "openid email profile",
  loadUserInfo: true,
  automaticSilentRenew: true,
};

export function CognitoAuthProvider({ children }) {
  if (!clientId || !region || !userPoolId || !redirectUri) {
    console.error("❌ Missing Cognito environment variables.");
  }

  return <AuthProvider {...oidcConfig}>{children}</AuthProvider>;
}
