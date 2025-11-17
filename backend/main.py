from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from jose import jwt, jwk
from jose.utils import base64url_decode
from cachetools import TTLCache
import requests
import os
import time
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# CORS configuration - supports both localhost and Docker networking
allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://frontend:3000"
).split(",")
origins = [origin.strip() for origin in allowed_origins]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


COGNITO_REGION = os.getenv("COGNITO_REGION")
COGNITO_USER_POOL_ID = os.getenv("COGNITO_USER_POOL_ID")
COGNITO_CLIENT_ID = os.getenv("COGNITO_CLIENT_ID")

AZURE_TENANT_ID = os.getenv("AZURE_TENANT_ID")
AZURE_CLIENT_ID = os.getenv("AZURE_CLIENT_ID")

jwks_cache = TTLCache(maxsize=10, ttl=3600)

def get_jwks(jwks_url: str):
    if jwks_url not in jwks_cache:
        res = requests.get(jwks_url)
        res.raise_for_status()
        jwks_cache[jwks_url] = res.json()["keys"]
    return jwks_cache[jwks_url]

def verify_token(token: str):
    try:
        headers = jwt.get_unverified_header(token)
        claims = jwt.get_unverified_claims(token)
        issuer = claims.get("iss", "")

        if "amazonaws.com" in issuer:
            jwks_url = f"https://cognito-idp.{COGNITO_REGION}.amazonaws.com/{COGNITO_USER_POOL_ID}/.well-known/jwks.json"
            expected_aud = COGNITO_CLIENT_ID
            provider = "AWS Cognito"
        elif "login.microsoftonline.com" in issuer:
            jwks_url = f"https://login.microsoftonline.com/{AZURE_TENANT_ID}/discovery/v2.0/keys"
            expected_aud = AZURE_CLIENT_ID
            provider = "Azure AD"
        else:
            raise HTTPException(status_code=401, detail="Unknown token issuer")

        jwks = get_jwks(jwks_url)
        key = next((k for k in jwks if k["kid"] == headers["kid"]), None)
        if not key:
            raise HTTPException(status_code=401, detail="Key not found in JWKS")

        public_key = jwk.construct(key)
        message, encoded_sig = token.rsplit(".", 1)
        if not public_key.verify(message.encode(), base64url_decode(encoded_sig.encode())):
            raise HTTPException(status_code=401, detail="Invalid signature")

        if claims["exp"] < time.time():
            raise HTTPException(status_code=401, detail="Token expired")

        aud = claims.get("aud")
        if isinstance(aud, list):
            if expected_aud not in aud:
                raise HTTPException(status_code=401, detail="Audience mismatch")
        elif aud != expected_aud:
            raise HTTPException(status_code=401, detail="Audience mismatch")

        return {"provider": provider, "claims": claims}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token validation error: {e}")

def get_current_user(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing Authorization")
    token = auth_header.split(" ")[1]
    return verify_token(token)

@app.get("/")
def home():
    return {"message": "FastAPI backend running!"}

@app.get("/secure")
def secure_endpoint():
    return {"status": "success", "message": "You accessed a protected API!"}