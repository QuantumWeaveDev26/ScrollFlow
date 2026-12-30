// Do not create a session from an unverified email.
export function POST() {
  return Response.json(
    { error: "Google authentication is unavailable. Use email sign-in." },
    { status: 503 },
  );
}
