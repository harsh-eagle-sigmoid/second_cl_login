"use client";

import { useEffect } from "react";
import { useMsal } from "@azure/msal-react";

export default function AzureRedirectPage() {
  const { instance } = useMsal();

  useEffect(() => {
    instance
      .handleRedirectPromise()
      .then((response) => {
        if (response) {
          console.log("Azure login success:", response.account);
        }
      })
      .catch((error) => {
        console.error("Azure redirect error:", error);
      });
  }, [instance]);

  return (
    <div className="flex items-center justify-center min-h-screen text-lg">
      Redirecting... Please wait.
    </div>
  );
}
