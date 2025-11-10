"use client";

import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useMsal } from "@azure/msal-react";
import { useAuthProvider } from "./layout"; // layout exports this

export default function Home() {
  const { provider, setProvider } = useAuthProvider();
  const awsAuth = useAuth();
  const { instance } = useMsal();

  const [user, setUser] = useState(null);

  // --- helper: read provider from storage on mount (in case app reloaded without provider state) ---
  useEffect(() => {
    if (!provider && typeof window !== "undefined") {
      const p = localStorage.getItem("auth_provider");
      if (p) setProvider(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ===== AWS STATE SYNC =====
  useEffect(() => {
    if (provider === "aws") {
      if (awsAuth.isAuthenticated && awsAuth.user?.profile) {
        const p = awsAuth.user.profile;
        setUser({
          name: p.name || p.preferred_username || p.email || "Unknown",
          email: p.email || p.preferred_username || "",
          source: "AWS",
        });
      } else if (!awsAuth.isLoading) {
        setUser(null);
      }
    }
  }, [provider, awsAuth.isAuthenticated, awsAuth.user, awsAuth.isLoading]);

  // ===== CLEAR STATE after logout redirect =====
  // ✅ After redirect back from logout, clear cached state
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("logout") === "success") {
    // delay cleanup slightly to allow redirect logic
    setTimeout(() => {
      localStorage.removeItem("auth_provider");
      localStorage.removeItem("azure_user");
      sessionStorage.clear();
      window.history.replaceState({}, document.title, "/");
      setUser(null);
    }, 300);
  }
}, []);


  // ===== AZURE STATE SYNC =====
  // ===== AZURE STATE SYNC (handle redirect promise and account) =====
// ===== AZURE STATE SYNC (handle redirect promise and account) =====
useEffect(() => {
  if (provider !== "azure" || !instance) return;

  const syncAzure = async () => {
    try {
      // Try to finish redirect login if it just happened
      const response = await instance.handleRedirectPromise();

      if (response && response.account) {
        instance.setActiveAccount(response.account);
        localStorage.setItem("azure_user", JSON.stringify(response.account)); // store
        setUser({
          name: response.account.name || response.account.username || "Unknown",
          email: response.account.username || response.account.localAccountId || "",
          source: "Azure",
        });
        return;
      }

      // If redirect flow is not active, check cache/localStorage
      const active = instance.getActiveAccount() || instance.getAllAccounts()[0];
      if (active) {
        localStorage.setItem("azure_user", JSON.stringify(active)); // store for next reload
        setUser({
          name: active.name || active.username || "Unknown",
          email: active.username || active.localAccountId || "",
          source: "Azure",
        });
        return;
      }

      // If nothing in MSAL, check manual localStorage (fallback)
      const saved = localStorage.getItem("azure_user");
      if (saved) {
        const u = JSON.parse(saved);
        setUser({
          name: u.name || u.username || "Unknown",
          email: u.username || u.localAccountId || "",
          source: "Azure",
        });
      }
    } catch (err) {
      console.warn("Azure redirect handling error:", err);
      const saved = localStorage.getItem("azure_user");
      if (saved) {
        const u = JSON.parse(saved);
        setUser({
          name: u.name || u.username || "Unknown",
          email: u.username || u.localAccountId || "",
          source: "Azure",
        });
      }
    }
  };

  syncAzure();
}, [provider, instance]);



  // ===== LOGIN HANDLERS =====
  const handleAWSLogin = async () => {
    try {
      setProvider("aws");
      localStorage.setItem("auth_provider", "aws");
      await awsAuth.signinRedirect();
    } catch (err) {
      console.error("AWS login error:", err);
    }
  };

  const handleAzureLogin = async () => {
    try {
      setProvider("azure");
      localStorage.setItem("auth_provider", "azure");

      await instance.loginRedirect({
        scopes: ["openid", "profile", "email", "offline_access"],
        prompt: "select_account",
      });
    } catch (err) {
      console.error("Azure login error:", err);
    }
  };

  // ===== LOGOUT =====
  const handleLogout = async () => {
  try {
    const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN; // keep full https://
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    const logoutRedirectUri = encodeURIComponent(
      process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI + "?logout=success"
    );

    const logoutUrl = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${logoutRedirectUri}`;

    // redirect user to AWS Cognito logout page
    window.location.href = logoutUrl;
  } catch (error) {
    console.error("Logout error:", error);
  }
};


  // ===== UI =====
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="bg-black/60 p-8 rounded-xl shadow-lg text-center w-96">
        {!user ? (
          <>
            <h1 className="text-2xl mb-6 font-semibold">Login Portal</h1>
            <button
              onClick={handleAWSLogin}
              className="bg-yellow-500 hover:bg-yellow-600 px-6 py-3 m-2 rounded-lg font-medium"
            >
              Login with AWS
            </button>
            <button
              onClick={handleAzureLogin}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 m-2 rounded-lg font-medium"
            >
              Login with Azure
            </button>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-green-400 mb-2">
              ✅ {user.source} Login Successful
            </h2>
            <p className="text-lg font-medium">{user.name}</p>
            <p className="text-gray-300 text-sm">{user.email}</p>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-6 py-3 mt-5 rounded-lg font-medium"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
}
