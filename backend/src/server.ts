import "dotenv/config";
import { serve } from "@hono/node-server";
import app from "./api/index";

const port = process.env.PORT ? parseInt(process.env.PORT) : 5000;

console.log(`🚀 SafeBite Backend is listening on all interfaces at http://0.0.0.0:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: "0.0.0.0", // Crucial: Bind to all interfaces so your mobile phone can connect!
});
