"use client";

import { useState } from "react";
import { AuthProvider, useAuth } from "react-oidc-context";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider, useMsal } from "@azure/msal-react";

// ======================= AWS Cognito Config ===========================
const cognitoConfig = {
  authority: `https://cognito-idp.${process.env.NEXT_PUBLIC_COGNITO_REGION}.amazonaws.com/${process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID}`,
  client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
  redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URI,
  response_type: "code",
  scope: process.env.NEXT_PUBLIC_COGNITO_SCOPE,
};

// ======================= Azure AD Config ===============================
const msalConfig = {
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`,
    redirectUri: process.env.NEXT_PUBLIC_AZURE_REDIRECT_URI,
  },
};

// Create MSAL instance
const pca = new PublicClientApplication(msalConfig);

// ======================= AWS Login Component ===========================
function AWSLogin() {
  const auth = useAuth();

  if (!auth) return <div>Loading AWS Cognito...</div>;
  if (auth.isLoading) return <div>Loading...</div>;

  if (auth.error)
    return (
      <div className="text-red-500">
        Error: {auth.error.message || "Login failed"}
      </div>
    );

  if (auth.isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-semibold">
          Welcome, {auth.user?.profile?.email || "User"} 🎉
        </h2>
        <button
          onClick={() => auth.signoutRedirect()}
          className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => auth.signinRedirect()}
      className="bg-blue-600 text-white px-8 py-3 rounded-xl text-lg font-medium hover:bg-blue-700 transition"
    >
      Login with AWS Cognito
    </button>
  );
}

// ======================= Azure AD Login Component ======================
function AzureLogin() {
  const { instance, accounts } = useMsal();
  const activeAccount = accounts[0];

  const handleLogin = async () => {
    try {
      await instance.loginPopup({
        scopes: ["openid", "email", "profile", "offline_access"],
      });
    } catch (err) {
      console.error("Azure login error:", err);
    }
  };

  const handleLogout = async () => {
    await instance.logoutPopup();
  };

  if (activeAccount) {
    return (
      <div className="flex flex-col items-center justify-center gap-4">
        <h2 className="text-2xl font-semibold">
          Welcome, {activeAccount.username} 🎉
        </h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleLogin}
      className="bg-indigo-600 text-white px-8 py-3 rounded-xl text-lg font-medium hover:bg-indigo-700 transition"
    >
      Login with Azure AD
    </button>
  );
}

// ======================= Main Page =====================================
export default function HomePage() {
  const [provider, setProvider] = useState(null);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-gray-800">
      <div className="bg-white shadow-lg rounded-2xl p-10 w-[400px] flex flex-col items-center gap-6">
        <h1 className="text-3xl font-bold text-center">Login Portal</h1>
        <p className="text-center text-gray-500">
          Choose a provider to sign in securely
        </p>

        {!provider && (
          <div className="flex flex-col w-full gap-4">
            <button
              onClick={() => setProvider("aws")}
              className="bg-yellow-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-yellow-600 transition"
            >
              Continue with AWS Cognito
            </button>
            <button
              onClick={() => setProvider("azure")}
              className="bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 transition"
            >
              Continue with Azure AD
            </button>
          </div>
        )}

        {provider === "aws" && (
          <AuthProvider {...cognitoConfig}>
            <AWSLogin />
          </AuthProvider>
        )}

        {provider === "azure" && (
          <MsalProvider instance={pca}>
            <AzureLogin />
          </MsalProvider>
        )}
      </div>
    </div>
  );
}
