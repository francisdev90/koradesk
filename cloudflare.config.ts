import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "koradesk-preview",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-11",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      DB: bindings.d1({
        id: "5e727c3c-01bd-4e69-89da-e2d85feb97ef",
        name: "koradesk-db",
      }),
      ACCOUNT_MODE: bindings.text("preview"),
      AUTH_SECRET: bindings.secret("AUTH_SECRET"),
      BETTER_AUTH_URL: bindings.text("https://koradesk-preview.koradesk.workers.dev"),
      TURNSTILE_SECRET_KEY: bindings.secret("TURNSTILE_SECRET_KEY"),
      ASSETS: bindings.assets(),
    },
  }),
});
