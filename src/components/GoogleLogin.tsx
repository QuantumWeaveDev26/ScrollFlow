import { afterLogin } from "@/lib/returnToDraft";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useEffect, useRef, useState } from "react";
type GoogleClient = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        nonce: string;
        callback: (data: { credential: string }) => void;
      }) => void;
      renderButton: (el: HTMLElement, options: Record<string, string>) => void;
    };
  };
};
export function GoogleLogin() {
  const router = useRouter();
  const { refresh } = useAuth();
  const node = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let cancelled = false;
    async function start() {
      const config = await (
        await fetch("/api/auth/google", { cache: "no-store" })
      ).json();
      if (cancelled || !config.configured) return;
      const api = () =>
        (window as Window & { google?: GoogleClient }).google?.accounts.id;
      if (!api())
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://accounts.google.com/gsi/client";
          script.async = true;
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.appendChild(script);
        });
      if (cancelled || !node.current) return;
      const client = api();
      if (!client) throw Error();
      client.initialize({
        client_id: config.clientId,
        nonce: config.nonce,
        callback: async ({ credential }) => {
          try {
            const result = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential }),
            });
            if (!result.ok) {
              setMessage((await result.json()).error);
              return;
            }
            await refresh();
            router.replace(afterLogin());
          } catch {
            setMessage("Google sign-in failed. Please retry.");
          }
        },
      });
      node.current.replaceChildren();
      client.renderButton(node.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
      });
    }
    start().catch(() => {
      if (!cancelled)
        setMessage("Google sign-in unavailable. Use email instead.");
    });
    return () => {
      cancelled = true;
    };
  }, [router, refresh]);
  return (
    <>
      <div ref={node} style={{ display: "flex", justifyContent: "center" }} />
      {message && <p role="alert">{message}</p>}
    </>
  );
}
