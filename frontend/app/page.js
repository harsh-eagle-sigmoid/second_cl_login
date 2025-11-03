"use client";

import { useAuth } from "react-oidc-context";

export default function Home() {
  const auth = useAuth();

  // ✅ Call your FastAPI backend with the Cognito access token
  const callBackend = async () => {
    try {
      const token = auth.user?.access_token;
      if (!token) {
        alert("No access token found — please login first.");
        return;
      }

      const res = await fetch("http://localhost:8000/secure", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Backend error: ${text}`);
      }

      const data = await res.json();
      console.log("✅ Backend response:", data);
      alert(JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("❌ Error calling backend:", err);
      alert(`Error calling backend: ${err.message}`);
    }
  };

  // ✅ Use .env variables (from Next.js) for logout
  const signOutRedirect = () => {
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
    const logoutUri = process.env.NEXT_PUBLIC_LOGOUT_REDIRECT_URI;
    const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;

    if (!clientId || !logoutUri || !cognitoDomain) {
      alert("Cognito logout configuration missing in .env");
      return;
    }

    // Redirect to Cognito logout URL
    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
      logoutUri
    )}`;
  };

  // ✅ Render logic
  if (auth.isLoading) return <div>Loading...</div>;
  if (auth.error)
    return <div style={{ color: "red" }}>Error: {auth.error.message}</div>;

  if (auth.isAuthenticated) {
    return (
      <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
        <h2>Welcome, {auth.user?.profile?.email || "User"}</h2>
        <p>
          You are successfully authenticated with AWS Cognito 🎉
        </p>
        <button onClick={callBackend}>🔒 Call Secure Backend API</button>
        <button
          onClick={() => signOutRedirect()}
          style={{ marginLeft: "10px" }}
        >
          🚪 Sign Out
        </button>

        <pre
          style={{
            background: "#f5f5f5",
            padding: "10px",
            borderRadius: "8px",
            marginTop: "20px",
            fontSize: "12px",
            overflowX: "auto",
          }}
        >
          {JSON.stringify(auth.user, null, 2)}
        </pre>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Login with AWS Cognito</h2>
      <button onClick={() => auth.signinRedirect()}>🔑 Sign In</button>
    </div>
  );
}
