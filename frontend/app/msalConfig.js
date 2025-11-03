export const msalConfig = {
  auth: {
    clientId: "f93c1aaa-8074-43d6-bd7e-6f10935faf55", // from your Azure AD app
    authority: "https://login.microsoftonline.com/59f995ec-a4cf-4f58-aa70-b6a8f4764c1c", // Tenant ID
    redirectUri: "http://localhost:3000",
    postLogoutRedirectUri: "http://localhost:3000",
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  },
};
