import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
export async function verifyIdentity(
  token: string,
  clientId: string,
  nonce: string,
  keys: JWTVerifyGetKey = googleKeys,
) {
  if (!clientId || !nonce || !token) throw Error("Missing credentials");
  const { payload } = await jwtVerify(token, keys, {
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: clientId,
    algorithms: ["RS256"],
    requiredClaims: ["exp", "sub", "iat", "nonce", "email"],
    maxTokenAge: "10m",
    clockTolerance: 5,
  });
  if (
    payload.nonce !== nonce ||
    payload.email_verified !== true ||
    typeof payload.email !== "string" ||
    !payload.email.includes("@") ||
    !payload.sub ||
    (payload.azp && payload.azp !== clientId)
  )
    throw Error("Invalid identity");
  return {
    subject: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: String(payload.name || payload.email).slice(0, 120),
  };
}
