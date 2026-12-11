import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  define: {
    "process.env.NEXT_PUBLIC_ACCOUNT_PREVIEW_MODE": JSON.stringify("true"),
  },
  resolve: {
    alias: {
      "@/lib/cloudflare-context": fileURLToPath(new URL("./src/lib/cloudflare-context-vinext.ts", import.meta.url)),
    },
  },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
