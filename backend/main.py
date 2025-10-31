from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from jose import jwk, jwt
from jose.utils import base64url_decode
from cachetools import TTLCache
import requests
import os
from dotenv import load_dotenv
import time

# ------------------------------------------------------------
# ✅ Load environment variables
# ------------------------------------------------------------
load_dotenv()

# ------------------------------------------------------------
# ✅ FastAPI app setup
# ------------------------------------------------------------
app = FastAPI(title="Cognito Auth Backend", version="1.0")

# Allow frontend (Next.js) to call backend
origins = [
    "http://localhost:3000",  # Next.js app
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------
# ✅ Cognito configuration (from unified .env)
# ------------------------------------------------------------
REGION = os.getenv("COGNITO_REGION")
USER_POOL_ID = os.getenv("COGNITO_USER_POOL_ID")
APP_CLIENT_ID = os.getenv("COGNITO_CLIENT_ID")
COGNITO_DOMAIN = os.getenv("COGNITO_DOMAIN")

# Validate required settings
missing_vars = [var for var in ["COGNITO_REGION", "COGNITO_USER_POOL_ID", "COGNITO_CLIENT_ID"] if not os.getenv(var)]
if missing_vars:
    raise Exception(f"❌ Missing required Cognito environment variables: {', '.join(missing_vars)}")

# JWKS URL to fetch Cognito public keys
COGNITO_KEYS_URL = f"https://cognito-idp.{REGION}.amazonaws.com/{USER_POOL_ID}/.well-known/jwks.json"

# Cache JWKS for 1 hour
jwks_cache = TTLCache(maxsize=1, ttl=3600)


# ------------------------------------------------------------
# ✅ Fetch and cache JWKS
# ------------------------------------------------------------
def get_jwks():
    """Fetch and cache Cognito JSON Web Keys (JWKS)."""
    if "keys" not in jwks_cache:
        response = requests.get(COGNITO_KEYS_URL)
        response.raise_for_status()
        jwks_cache["keys"] = response.json()["keys"]
    return jwks_cache["keys"]


# ------------------------------------------------------------
# ✅ Verify JWT
# ------------------------------------------------------------
def verify_token(token: str):
    """Verify JWT token using AWS Cognito public keys."""
    try:
        # Get key ID from header
        headers = jwt.get_unverified_header(token)
        kid = headers["kid"]

        # Get matching public key
        keys = get_jwks()
        key = next((k for k in keys if k["kid"] == kid), None)
        if not key:
            raise HTTPException(status_code=401, detail="Public key not found in JWKS")

        # Verify signature
        public_key = jwk.construct(key)
        message, encoded_sig = token.rsplit(".", 1)
        decoded_sig = base64url_decode(encoded_sig.encode())
        if not public_key.verify(message.encode(), decoded_sig):
            raise HTTPException(status_code=401, detail="Invalid token signature")

        # Decode and verify claims
        claims = jwt.get_unverified_claims(token)

        # Verify audience (App Client ID)
        if claims.get("aud") != APP_CLIENT_ID:
            raise HTTPException(status_code=401, detail="Token audience mismatch")

        # Verify expiration
        if claims.get("exp") < int(time.time()):
            raise HTTPException(status_code=401, detail="Token has expired")

        return claims

    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")


# ------------------------------------------------------------
# ✅ Dependency to extract and verify the token
# ------------------------------------------------------------
def get_current_user(request: Request):
    """Extract and validate Bearer token from Authorization header."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    token = auth_header.split(" ")[1]
    return verify_token(token)


# ------------------------------------------------------------
# ✅ Routes
# ------------------------------------------------------------
@app.get("/")
def health_check():
    return {"message": "✅ FastAPI backend running successfully!"}


@app.get("/secure")
def secure_route(user: dict = Depends(get_current_user)):
    return {
        "message": "🔒 Secure route accessed successfully!",
        "user_email": user.get("email"),
        "claims": user,
    }
