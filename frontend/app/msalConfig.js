export const msalConfig = {
  auth: {
    clientId: "f93c1aaa-8074-43d6-bd7e-6f10935faf55", // Azure AD App Client ID
    authority: "https://login.microsoftonline.com/59f995ec-a4cf-4f58-aa70-b6a8f4764c1c/v2.0", // <-- added /v2.0
    redirectUri: "http://localhost:3000", // must match portal
    postLogoutRedirectUri: "http://localhost:3000",
  },
  cache: {
    cacheLocation: "localStorage", // keep login after refresh
    storeAuthStateInCookie: false, // set to true if you test on IE
  },
};
