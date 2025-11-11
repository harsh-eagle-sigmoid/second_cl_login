"use client";

import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { useMsal } from "@azure/msal-react";
import { useAuthProvider } from "./layout";
import "./globals.css";

export default function Home() {
  const { provider, setProvider } = useAuthProvider();
  const awsAuth = useAuth();
  const { instance } = useMsal();
  const [user, setUser] = useState(null);
  const [particles, setParticles] = useState([]);

  
  const normalizeUser = (profile, source) => {
    if (!profile) return null;

    
    const isUUID = (str) =>
      typeof str === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

    const rawName =
      profile.name ||
      profile.preferred_username ||
      profile.given_name ||
      profile.email ||
      "";

    const rawEmail = profile.email || "";

    
    let name = rawName;
    if (!name || isUUID(name) || name === profile.sub || name.includes("@")) {
      name = rawEmail ? rawEmail.split("@")[0] : "User";
    }

    
    let email = "";
    if (rawEmail && rawEmail.includes("@")) {
      email = rawEmail;
    }

    return { name, email, source };
  };

  // 🎆 Generate random background particles
  useEffect(() => {
    const random = (min, max) => Math.random() * (max - min) + min;
    const generated = Array.from({ length: 150 }).map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      animationDuration: `${random(6, 14)}s`,
      animationDelay: `${random(0, 6)}s`,
      x: `${random(-200, 200)}px`,
      y: `${random(-200, 200)}px`,
    }));
    setParticles(generated);
  }, []);

  
  useEffect(() => {
    if (!provider && typeof window !== "undefined") {
      const p = localStorage.getItem("auth_provider");
      if (p) setProvider(p);
    }
  }, []);

  // === AWS STATE SYNC ===
  // ===== AWS STATE SYNC =====
useEffect(() => {
  if (provider === "aws") {
    if (awsAuth.isAuthenticated && awsAuth.user?.profile) {
      const normalized = normalizeUser(awsAuth.user.profile, "AWS");
      setUser(normalized);
      localStorage.setItem("aws_user", JSON.stringify(normalized)); // ✅ persist
    } else if (!awsAuth.isLoading) {
      // 🧠 Try to restore from localStorage if session exists
      const saved = localStorage.getItem("aws_user");
      if (saved) {
        setUser(JSON.parse(saved));
      } else {
        setUser(null);
      }
    }
  }
}, [provider, awsAuth.isAuthenticated, awsAuth.user, awsAuth.isLoading]);

  // === Azure Sync ===
  useEffect(() => {
  if (provider !== "azure" || !instance) return;

  const syncAzure = async () => {
    try {
      const response = await instance.handleRedirectPromise();

      if (response && response.account) {
        instance.setActiveAccount(response.account);
        localStorage.setItem("azure_user", JSON.stringify(response.account));
        setUser({ ...normalizeUser(response.account, "Azure"), source: "Azure" });
        return;
      }

      // Try to restore from active account or local storage
      const active = instance.getActiveAccount() || instance.getAllAccounts()[0];
      if (active) {
        localStorage.setItem("azure_user", JSON.stringify(active));
        setUser({ ...normalizeUser(active, "Azure"), source: "Azure" });
        return;
      }

      // Local storage fallback
      const saved = localStorage.getItem("azure_user");
      if (saved) {
        const u = JSON.parse(saved);
        setUser({ ...normalizeUser(u, "Azure"), source: "Azure" });
      }
    } catch (err) {
      console.warn("Azure redirect handling error:", err);

      // Final fallback to saved user
      const saved = localStorage.getItem("azure_user");
      if (saved) {
        const u = JSON.parse(saved);
        console.log("Azure account restored:", response?.account || active || u);

        setUser({ ...normalizeUser(u, "Azure"), source: "Azure" });
      }
    }
  };

  syncAzure();
}, [provider, instance]);



  // === Logout handler ===
  const handleLogout = async () => {
  try {
    const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    const logoutRedirectUri = encodeURIComponent(
      process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI + "?logout=success"
    );
    const logoutUrl = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${logoutRedirectUri}`;

    localStorage.removeItem("aws_user"); // ✅ clear on logout

    window.location.href = logoutUrl;
  } catch (error) {
    console.error("Logout error:", error);
  }
};

  // === AWS login handler ===
  const handleAWSLogin = async () => {
    try {
      setProvider("aws");
      localStorage.setItem("auth_provider", "aws");
      await awsAuth.signinRedirect();
    } catch (err) {
      console.error("AWS login error:", err);
    }
  };

  // === Azure login handler ===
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

  // === Handle logout redirect cleanup ===
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("logout") === "success") {
      setTimeout(() => {
        localStorage.removeItem("auth_provider");
        localStorage.removeItem("azure_user");
        sessionStorage.clear();
        window.history.replaceState({}, document.title, "/");
        setUser(null);
      }, 300);
    }
  }, []);

  // === UI ===
  return (
    <div className="container">
      {/* 🎇 Background Particles */}
      <div className="particles">
        {particles.map((p, i) => (
          <span
            key={i}
            style={{
              top: p.top,
              left: p.left,
              animationDuration: p.animationDuration,
              animationDelay: p.animationDelay,
              "--x": p.x,
              "--y": p.y,
            }}
          ></span>
        ))}
      </div>

      {/* 🌟 Navbar */}
      <nav className="navbar">
        <div className="logo">
          ☁️ <h1>CloudPortal</h1>
        </div>
        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#">Features</a>
          <a href="#">Security</a>
          <a href="#">Contact</a>
        </div>
      </nav>

      {/* ✨ Main Section */}
      <main className="main">
        <div className="card">
          {!user ? (
            <>
              <h2 className="title">Secure Cloud Access</h2>
              <p className="subtitle">
                Choose your trusted cloud provider to access enterprise-grade
                security.
              </p>

              <button className="btn aws" onClick={handleAWSLogin}>
                Login with AWS
              </button>

              <button className="btn azure" onClick={handleAzureLogin}>
                Login with Azure
              </button>
            </>
          ) : (
            <>
                              <h2 className="title success">
                  ✅ {user.source === "AWS" ? "AWS Login Successful" : "Azure Login Successful"}
                </h2>

              {user.name && <p className="username">{user.name}</p>}
              {/* ✅ Show email only if it’s not redundant */}
              {user.email &&
                user.email !== `${user.name}@gmail.com` &&
                user.email !== user.name && (
                  <p className="email">{user.email}</p>
                )}
              <button className="btn logout" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </main>

      {/* 🌙 Footer */}
      <footer className="footer">
        © {new Date().getFullYear()} CloudPortal · Enterprise Cloud
        Authentication Platform
      </footer>
    </div>
  );
}
