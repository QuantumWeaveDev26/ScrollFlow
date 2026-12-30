import { generateKeyPair, SignJWT } from "jose";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = ts.transpileModule(
  readFileSync("src/lib/googleIdentity.ts", "utf8"),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  },
).outputText;
const { verifyIdentity } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      source.replace('"jose"', JSON.stringify(import.meta.resolve("jose"))),
    ).toString("base64")
);
const keys = await generateKeyPair("RS256");
const claims = {
  email: "sample@example.com",
  email_verified: true,
  iss: "https://accounts.google.com",
  sub: "sample",
  aud: "fixture",
  nonce: "challenge",
};
const verify = async (extra = {}, expiration = "2m", key = keys.privateKey) => {
  const token = await new SignJWT({ ...claims, ...extra })
    .setIssuedAt()
    .setExpirationTime(expiration)
    .setProtectedHeader({ alg: "RS256" })
    .sign(key);
  return verifyIdentity(
    token,
    "fixture",
    "challenge",
    async () => keys.publicKey,
  );
};
assert.equal((await verify()).subject, "sample");
for (const changes of [
  { aud: "wrong" },
  { iss: "other" },
  { nonce: "wrong" },
  { email_verified: false },
  { sub: "" },
])
  await assert.rejects(verify(changes));
await assert.rejects(verify({}, "-1h"));
await assert.rejects(
  verify({}, "2m", (await generateKeyPair("RS256")).privateKey),
);
console.log("PASS signed Google identity fixtures and seven invalid cases");
