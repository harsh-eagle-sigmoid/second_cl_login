"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useMsal } from "@azure/msal-react";
import { useAuthProvider } from "./layout";

export default function Home() {
  const { provider, setProvider } = useAuthProvider();
  const awsAuth = useAuth();
  const { instance, accounts, inProgress } = useMsal();
  const [loginMessage, setLoginMessage] = useState("");

  // ✅ Automatically trigger AWS login redirect when provider is AWS
  useEffect(() => {
    if (provider === "aws" && awsAuth && !awsAuth.isAuthenticated) {
      awsAuth
        .signinRedirect()
        .then(() => console.log("Redirecting to AWS Cognito..."))
        .catch((err) => console.error("AWS login error:", err));
    }
  }, [provider, awsAuth]);

  // ✅ Show message when AWS login completes
  useEffect(() => {
    if (awsAuth?.isAuthenticated && provider === "aws") {
      setLoginMessage("User logged in successfully with AWS Cognito");
    }
  }, [awsAuth?.isAuthenticated, provider]);

  // ✅ Manual Azure login popup
  const handleAzureLogin = async () => {
    try {
      setProvider("azure");

      if (!instance) {
        console.error("Azure MSAL instance not ready");
        return;
      }

      if (inProgress !== "none") {
        console.warn("Azure login already in progress");
        return;
      }

      await instance.loginPopup({
        scopes: ["openid", "email", "profile", "offline_access"],
        prompt: "select_account", // force account picker
      });

      console.log("✅ Azure login successful");
      setLoginMessage("User logged in successfully with Azure AD");
    } catch (err) {
      console.error("Azure login error:", err);
    }
  };

  // ✅ Trigger AWS login via button
  const handleAWSLogin = () => {
    setProvider("aws");
    // redirect happens automatically via useEffect
  };

  // ✅ Unified logout handler
  const handleLogout = async () => {
    try {
      if (provider === "aws" && awsAuth) {
        await awsAuth.signoutRedirect();
      } else if (provider === "azure" && instance) {
        await instance.logoutPopup();
      }
      setProvider(null);
      setLoginMessage("");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  // ✅ AWS Authenticated View
  if (provider === "aws" && awsAuth?.isAuthenticated) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Welcome, {awsAuth.user?.profile?.email}</h2>
        <p style={{ color: "green" }}>{loginMessage}</p>
        <button
          onClick={() =>
            fetch("http://localhost:8000/secure", {
              headers: { Authorization: `Bearer ${awsAuth.user.access_token}` },
            })
              .then((r) => r.json())
              .then((d) => alert(JSON.stringify(d, null, 2)))
          }
        >
          Call FastAPI
        </button>
        <button onClick={handleLogout} style={{ marginLeft: 10 }}>
          Logout AWS
        </button>
      </div>
    );
  }

  // ✅ Azure Authenticated View
  if (provider === "azure" && accounts.length > 0) {
    return (
      <div style={{ padding: 40 }}>
        <h2>Welcome, {accounts[0].username}</h2>
        <p style={{ color: "green" }}>{loginMessage}</p>
        <button onClick={handleLogout}>Logout Azure</button>
      </div>
    );
  }

  // ✅ Default Login Screen
  return (
    <div style={{ padding: 50 }}>
      <h2>Select Login Provider</h2>
      <button onClick={handleAWSLogin}>Login with AWS Cognito</button>
      <button onClick={handleAzureLogin} style={{ marginLeft: 10 }}>
        Login with Azure AD
      </button>
    </div>
  );
}
