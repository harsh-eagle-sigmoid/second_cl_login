const cognitoConfig = {
  authority: "https://cognito-idp.ap-south-1.amazonaws.com/ap-south-1_U7cXG7hRT",
  client_id: "5i3dgkhbbscrc18ssdmv0u29bq",   // your Cognito App Client ID
  redirect_uri: "http://localhost:3000",
  response_type: "code",
  scope: "openid profile email",
  automaticSilentRenew: true,
};
