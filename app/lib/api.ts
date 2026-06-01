import { hc } from "hono/client";
import type { AppType } from "../../backend/src/api/index";

// Hardcode your permanent localtunnel backend address.
// This completely bypasses all environment variable and Metro caching bugs!
const baseUrl = "https://safebite-bw9o.onrender.com";

console.log("[SafeBite Client] Connecting to API base URL:", baseUrl);

// Instantiate the Hono RPC Client with the security-bypass headers.
const client = hc<AppType>(baseUrl, {
  headers: {
    "Bypass-Tunnel-Reminder": "true",
  },
});

export const api = client.api;