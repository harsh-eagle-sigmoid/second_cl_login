// /frontend/cognitoConfig.js

export const cognitoConfig = {
  authority: "https://ap-south-1u7cxg7hrt.auth.ap-south-1.amazoncognito.com",
  client_id: "5i3dgkhbbscrc18ssdmv0u29bq",  // Your Cognito App Client ID
  redirect_uri: "http://localhost:3000",     // Must match Cognito callback URL exactly
  post_logout_redirect_uri: "http://localhost:3000",
  response_type: "code",
  scope: "openid email profile",
  automaticSilentRenew: true,
  loadUserInfo: true,
};
