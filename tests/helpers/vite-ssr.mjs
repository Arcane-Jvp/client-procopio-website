import { createServer } from "vite";

// These tests load SSR modules only. Do not start the client dependency
// scanner, which races against server teardown on a fresh npm ci.
export function createSsrTestServer() {
  return createServer({
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false, watch: null },
  });
}
