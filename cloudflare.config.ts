import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "koradesk-preview",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-11",
    domains: ["invlyra.com", "www.invlyra.com"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      DB: bindings.d1({
        id: "1bc4c31f-3b84-423a-9b3c-d9e8c58320ef",
        name: "invlyra-db",
      }),
      AUTH_SECRET: bindings.secret(),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAGsMuXTu-biIMSjB"),
      BETTER_AUTH_URL: bindings.text("https://invlyra.com"),
      ASSETS: bindings.assets(),
    },
  }),
});
