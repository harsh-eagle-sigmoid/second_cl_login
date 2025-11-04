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

  // --- Automatically trigger AWS login ---
  useEffect(() => {
    if (provider === "aws" && awsAuth && !awsAuth.isAuthenticated) {
      awsAuth
        .signinRedirect()
        .then(() => console.log("Redirecting to AWS Cognito..."))
        .catch((err) => console.error("AWS login error:", err));
    }
  }, [provider, awsAuth]);

  // --- Show message after AWS login ---
  useEffect(() => {
    if (awsAuth?.isAuthenticated && provider === "aws") {
      setLoginMessage("User logged in successfully with AWS Cognito");
    }
  }, [awsAuth?.isAuthenticated, provider]);

  // --- Azure login popup ---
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
        prompt: "select_account",
      });

      console.log("✅ Azure login successful");
      setLoginMessage("User logged in successfully with Azure AD");
    } catch (err) {
      console.error("Azure login error:", err);
    }
  };

  // --- AWS login handler ---
  const handleAWSLogin = () => {
    setProvider("aws");
  };

  // --- Unified logout ---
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

  // --- AWS Logged-in View ---
  if (provider === "aws" && awsAuth?.isAuthenticated) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2>Welcome, {awsAuth.user?.profile?.email}</h2>
          <p style={styles.success}>{loginMessage}</p>

          <button
            style={styles.primaryButton}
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

          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout AWS
          </button>
        </div>
      </div>
    );
  }

  // --- Azure Logged-in View ---
  if (provider === "azure" && accounts.length > 0) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2>Welcome, {accounts[0].username}</h2>
          <p style={styles.success}>{loginMessage}</p>

          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout Azure
          </button>
        </div>
      </div>
    );
  }

  // --- Default (Before Login) ---
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>Login Portal</h2>
        <p style={{ color: "#555" }}>Select your login provider</p>

        <button style={styles.awsButton} onClick={handleAWSLogin}>
          Login with AWS Cognito
        </button>

        <button style={styles.azureButton} onClick={handleAzureLogin}>
          Login with Azure AD
        </button>
      </div>
    </div>
  );
}

// --- Simple inline styles (no Tailwind needed) ---
const styles = {
  container: {
    height: "100vh",
    background: "linear-gradient(to bottom right, #f8f9fa, #e9ecef)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "'Segoe UI', sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: "12px",
    padding: "40px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    textAlign: "center",
    width: "100%",
    maxWidth: "380px",
  },
  primaryButton: {
    marginTop: "10px",
    backgroundColor: "#007bff",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  awsButton: {
    backgroundColor: "#f7941e",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    width: "100%",
    marginTop: "10px",
    fontWeight: "bold",
  },
  azureButton: {
    backgroundColor: "#0078d4",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    width: "100%",
    marginTop: "10px",
    fontWeight: "bold",
  },
  logoutButton: {
    marginTop: "10px",
    backgroundColor: "#d9534f",
    color: "#fff",
    padding: "10px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  success: {
    color: "green",
    marginBottom: "10px",
  },
};
