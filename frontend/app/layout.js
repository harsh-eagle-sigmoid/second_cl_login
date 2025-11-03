"use client";

import { CognitoAuthProvider } from "./authenticator";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, fontFamily: "sans-serif" }}>
        {/* ✅ Wrap entire app with Cognito provider */}
        <CognitoAuthProvider>{children}</CognitoAuthProvider>
      </body>
    </html>
  );
}
