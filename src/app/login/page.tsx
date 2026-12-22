"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (mode === "forgot") {
      setInfo(`If an account exists for ${email}, a password reset link has been queued.`);
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, password }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        await refresh();
        router.push("/account");
      }
    } catch {
      setError("Could not reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleContinue = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email || "builder@scrollflow.app",
          name: name || "ScrollFlow Builder",
        }),
      });
      if (res.ok) {
        await refresh();
        router.push("/account");
      } else {
        setError("Could not sign in right now.");
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="tide-glow grain"
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420, position: "relative", zIndex: 2 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Link href="/" className="brand-link" style={{ justifyContent: "center" }}>
            <span className="brand-mark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="" width={32} height={32} />
            </span>
            <span className="brand-wordmark">
              <span>scroll</span>
              <span>flow</span>
            </span>
          </Link>
        </div>

        <div className="form-card">
          <h1
            className="font-display"
            style={{
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              textAlign: "center",
            }}
          >
            {mode === "login"
              ? "Welcome back"
              : mode === "register"
                ? "Create your account"
                : "Reset password"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--color-mist)", textAlign: "center", marginTop: 6, marginBottom: 22 }}>
            {mode === "login"
              ? "Log in to sync saved templates and favorites."
              : mode === "register"
                ? "Save your favorite templates, components, and shaders."
                : "Enter your email to receive reset instructions."}
          </p>

          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={handleGoogleContinue}
                disabled={loading}
                className="btn-secondary"
                style={{ width: "100%", marginBottom: 16 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.2-.9 2.3-2 3l3.2 2.5c1.9-1.7 3-4.3 3-7.3 0-.7-.1-1.4-.2-2.1H12z" />
                  <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.2l-3.3 2.5C4.8 19.8 8.1 22 12 22z" />
                  <path fill="#FBBC05" d="M6.4 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8L3.1 7.7C2.4 9 2 10.5 2 12s.4 3 1.1 4.3l3.3-2.5z" />
                  <path fill="#4285F4" d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.8 4.2 3.1 7.7l3.3 2.5C7.2 7.8 9.4 6 12 6z" />
                </svg>
                Continue with Google
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 18,
                  color: "var(--color-dim)",
                  fontSize: 12,
                }}
              >
                <span style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
                <span>or</span>
                <span style={{ flex: 1, height: 1, background: "var(--color-line)" }} />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <div className="field-group">
                <label htmlFor="auth-name" className="field-label">Full name</label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="field-input"
                />
              </div>
            )}

            <div className="field-group">
              <label htmlFor="auth-email" className="field-label">Email</label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="field-input"
              />
            </div>

            {mode !== "forgot" && (
              <div className="field-group">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <label htmlFor="auth-password" className="field-label">Password</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      style={{ fontSize: 12, color: "var(--color-foam)" }}
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field-input"
                />
              </div>
            )}

            {error && (
              <p style={{ color: "#ff7b8a", fontSize: 13, marginBottom: 14 }}>{error}</p>
            )}
            {info && (
              <p style={{ color: "var(--color-foam)", fontSize: 13, marginBottom: 14 }}>{info}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: "100%" }}
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Log in"
                  : mode === "register"
                    ? "Create account"
                    : "Send reset link"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: 18, fontSize: 13.5, color: "var(--color-mist)" }}>
            {mode === "login" ? (
              <>
                New here?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                  style={{ color: "var(--color-bone)", fontWeight: 600 }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                  style={{ color: "var(--color-bone)", fontWeight: 600 }}
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <Link href="/" style={{ fontSize: 13.5, color: "var(--color-mist)" }}>
            ← Back to scrollflow
          </Link>
        </div>
      </div>
    </div>
  );
}
