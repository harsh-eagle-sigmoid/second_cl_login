"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "react-oidc-context";
import { useMsal, useMsalAuthentication } from "@azure/msal-react";
import { useAuthProvider } from "./layout";

const protectedApiScopes = ["api://<YOUR_AZURE_CLIENT_ID>/access_as_user"];

// ✅ Fixed Footer Component
const Footer = () => (
  <footer style={footerStyles.footer}>
    <div style={footerStyles.footerContainer}>
      <div style={footerStyles.socialIcons}>
        <a href="#" style={footerStyles.socialIconA}>
          <i className="fa-brands fa-facebook" style={footerStyles.socialIconI}></i>
        </a>
        <a href="#" style={footerStyles.socialIconA}>
          <i className="fa-brands fa-instagram" style={footerStyles.socialIconI}></i>
        </a>
        <a href="#" style={footerStyles.socialIconA}>
          <i className="fa-brands fa-twitter" style={footerStyles.socialIconI}></i>
        </a>
        <a href="#" style={footerStyles.socialIconA}>
          <i className="fa-brands fa-youtube" style={footerStyles.socialIconI}></i>
        </a>
      </div>
      <div style={footerStyles.footerNav}>
        <ul style={footerStyles.footerNavUl}>
          <li><a href="#top" style={footerStyles.footerNavUlLiA}>Home</a></li>
          <li><a href="#" style={footerStyles.footerNavUlLiA}>About</a></li>
          <li><a href="#" style={footerStyles.footerNavUlLiA}>Contact</a></li>
          <li><a href="#" style={footerStyles.footerNavUlLiA}>Team</a></li>
        </ul>
      </div>
    </div>
    <div style={footerStyles.footerBottom}>
      <p style={footerStyles.footerBottomP}>
        © {new Date().getFullYear()} Designed by <span style={footerStyles.designer}>Noman</span>
      </p>
    </div>
  </footer>
);

// --- Button Hover Effect ---
const borderRevealCSS = `
  .btn-border-reveal {
    position: relative;
    background: transparent !important;
    color: #fff !important;
    border: 2px solid #fff !important;
    overflow: hidden;
    z-index: 1;
    transition: color 0.3s ease;
  }
  .btn-border-reveal::after {
    content: "";
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 0;
    background: #9b59b6;
    transition: width 0.3s ease;
    z-index: -1;
  }
  .btn-border-reveal:hover::after {
    width: 100%;
  }
`;

// --- Navbar CSS ---
const navBarCSS = `
  @import url("https://fonts.googleapis.com/css2?family=Noto+Sans:wght@700&display=swap");

  header {
    position: fixed;
    top: 0;
    width: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(8px);
    z-index: 999;
    transition: background 0.3s ease, box-shadow 0.3s ease;
  }

  .navbar-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
    height: 70px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo {
    font-family: "Noto Sans", sans-serif;
    font-weight: 700;
    font-size: 1.8rem;
    color: white;
    margin: 0;
  }

  .nav-toggle {
    display: none;
  }

  .nav-toggle-label {
    display: flex;
    flex-direction: column;
    justify-content: center;
    cursor: pointer;
  }

  .nav-toggle-label span,
  .nav-toggle-label span::before,
  .nav-toggle-label span::after {
    content: "";
    background: white;
    height: 2px;
    width: 24px;
    border-radius: 2px;
    position: relative;
    transition: all 0.3s ease;
  }

  .nav-toggle-label span::before {
    position: absolute;
    top: -7px;
  }

  .nav-toggle-label span::after {
    position: absolute;
    top: 7px;
  }

  nav {
    position: fixed;
    top: 70px;
    left: 0;
    width: 100%;
    background: rgba(0, 0, 0, 0.95);
    transform: scaleY(0);
    transform-origin: top;
    transition: transform 0.3s ease-in-out;
    text-align: center;
  }

  nav ul {
    list-style: none;
    margin: 1.5rem 0;
    padding: 0;
  }

  nav li {
    margin: 1rem 0;
  }

  nav a {
    text-decoration: none;
    color: white;
    font-weight: 700;
    font-size: 1.2rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: color 0.3s ease, border-color 0.3s ease;
    position: relative;
  }

  nav a::before {
    content: "";
    position: absolute;
    bottom: -5px;
    left: 0;
    right: 0;
    height: 3px;
    background: white;
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.3s ease;
  }

  nav a:hover::before {
    transform: scaleX(1);
  }

  .nav-toggle:checked ~ nav {
    transform: scaleY(1);
  }

  @media screen and (min-width: 800px) {
    .nav-toggle-label {
      display: none;
    }

    nav {
      all: unset;
      display: flex;
      align-items: center;
    }

    nav ul {
      display: flex;
      align-items: center;
      margin: 0;
    }

    nav li {
      margin-left: 2rem;
    }

    nav a {
      font-size: 1rem;
      color: white;
    }

    nav a::before {
      height: 2px;
      top: 100%;
      background: white;
    }

    nav a:hover {
      color: white;
    }
  }
`;

export default function Home() {
  const { provider, setProvider } = useAuthProvider();
  const awsAuth = useAuth();
  const { instance, accounts } = useMsal();
  const [azureAccessToken, setAzureAccessToken] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isAuthenticated =
    (provider === "aws" && awsAuth?.isAuthenticated) ||
    (provider === "azure" && accounts.length > 0);

  const userIdentifier =
    provider === "aws"
      ? awsAuth.user?.profile?.email
      : accounts.length > 0
      ? accounts[0].username
      : null;

  const handleScroll = useCallback(() => setIsScrolled(window.scrollY > 50), []);
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleAzureLogin = async () => {
    try {
      setProvider("azure");
      await instance.loginRedirect();
    } catch (err) {
      console.error("Azure login error:", err);
    }
  };

  const handleAWSLogin = async () => {
  try {
    setProvider("aws");
    await awsAuth.signinRedirect();  // ✅ triggers AWS Cognito login flow
  } catch (err) {
    console.error("AWS login error:", err);
  }
};


  const handleLogout = async () => {
    try {
      if (provider === "aws" && awsAuth) await awsAuth.signoutRedirect();
      else if (provider === "azure" && instance) await instance.logoutPopup();
      setProvider(null);
      setAzureAccessToken(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const globalStyles = `
    body, html {
      margin: 0;
      padding: 0;
      font-family: 'Poppins', sans-serif;
      background: #000;
      overflow-x: hidden;
    }
  `;

  return (
    <div style={styles.page}>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <style dangerouslySetInnerHTML={{ __html: borderRevealCSS }} />
      <style dangerouslySetInnerHTML={{ __html: navBarCSS }} />

      {/* ✅ Fixed Navbar */}
      <header
        style={{
          backgroundColor: isScrolled ? "rgba(0,0,0,0.9)" : "transparent",
          boxShadow: isScrolled ? "0 2px 8px rgba(0,0,0,0.3)" : "none",
        }}
      >
        <div className="navbar-container">
          <h1 className="logo">SecureAuth</h1>

          <input type="checkbox" id="nav-toggle" className="nav-toggle" />
          <label htmlFor="nav-toggle" className="nav-toggle-label">
            <span></span>
          </label>

          <nav>
            <ul>
              <li><a href="#top">Home</a></li>
              <li><a href="#">About</a></li>
              {isAuthenticated ? (
                <li>
                  <a onClick={handleLogout}>
                    Logout ({userIdentifier?.split("@")[0]})
                  </a>
                </li>
              ) : (
                <li><a onClick={handleAWSLogin}>Login</a></li>
              )}
              <li><a href="#">Contact</a></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" style={styles.hero}>
        <div style={styles.overlay}></div>
        <div style={styles.card}>
          <h2 style={styles.title}>
            {isAuthenticated
              ? `Welcome, ${userIdentifier?.split("@")[0]}`
              : "Welcome to SecureAuth Portal"}
          </h2>
          <p style={styles.subtitle}>
            {isAuthenticated
              ? `You are logged in via ${provider.toUpperCase()}.`
              : "Please sign in with your preferred provider."}
          </p>

          {!isAuthenticated ? (
            <div style={styles.loginInputsContainer}>
              <button
                style={styles.awsBtn}
                onClick={handleAWSLogin}
                className="btn-border-reveal"
              >
                Login with AWS Cognito
              </button>
              <button
                style={styles.azureBtn}
                onClick={handleAzureLogin}
                className="btn-border-reveal"
              >
                Login with Azure AD
              </button>
            </div>
          ) : (
            <button
              style={styles.protectedBtn}
              onClick={() => alert("Protected API Call")}
              className="btn-border-reveal"
            >
              Access Protected FastAPI Route
            </button>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

// --- Inline Styles ---
const buttonBaseStyle = {
  width: "100%",
  padding: "1rem",
  borderRadius: "4rem",
  fontWeight: "500",
  cursor: "pointer",
  fontSize: "1rem",
};

const styles = {
  page: { minHeight: "100vh", background: "#000", color: "#fff" },
  hero: {
    position: "relative",
    height: "100vh",
    backgroundImage: "url('/login-bg.png')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.3)",
  },
  card: {
    position: "relative",
    zIndex: 1,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.3)",
    padding: "2.5rem 1.5rem",
    borderRadius: "1rem",
    backdropFilter: "blur(10px)",
    textAlign: "center",
    maxWidth: "400px",
    width: "90%",
  },
  title: { fontSize: "1.8rem", marginBottom: "1rem" },
  subtitle: { fontSize: "1rem", marginBottom: "1.5rem" },
  loginInputsContainer: { display: "grid", rowGap: "1rem" },
  awsBtn: { ...buttonBaseStyle },
  azureBtn: { ...buttonBaseStyle },
  protectedBtn: { ...buttonBaseStyle, marginTop: "1rem" },
};

const footerStyles = {
  footer: { backgroundColor: "#111", width: "100%" },
  footerContainer: { padding: "40px 20px", backgroundColor: "#111" },
  socialIcons: { display: "flex", justifyContent: "center" },
  socialIconA: {
    textDecoration: "none",
    padding: "10px",
    backgroundColor: "white",
    margin: "10px",
    borderRadius: "50%",
  },
  socialIconI: { fontSize: "1.5em", color: "black" },
  footerNav: { margin: "20px 0" },
  footerNavUl: {
    display: "flex",
    justifyContent: "center",
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  footerNavUlLiA: {
    color: "white",
    margin: "0 10px",
    textDecoration: "none",
    opacity: 0.7,
  },
  footerBottom: {
    backgroundColor: "#000",
    padding: "15px",
    textAlign: "center",
  },
  footerBottomP: { color: "white", margin: 0 },
  designer: { opacity: 0.7, marginLeft: "5px" },
};
