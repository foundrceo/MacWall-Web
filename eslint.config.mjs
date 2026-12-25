import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // vinext / Vite build output (npm run build:cf).
    "dist/**",
    // Exact copy from the Mac app repo, kept for tests only: never edited here.
    "supabase/functions/macwall-license-verify/**",
  ]),
])

export default eslintConfig
