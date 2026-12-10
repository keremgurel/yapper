import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    ".vercel/**",
    "native-macos/.build/**",
    "native-macos/dist/**",
    ".analytics-private/**",
    // Cloudflare Worker with its own toolchain and generated runtime types.
    "workers/*/node_modules/**",
    "workers/*/.wrangler/**",
    "workers/*/worker-configuration.d.ts",
    // Remotion runner for the style library, with its own dependencies.
    "style-runner/node_modules/**",
    "style-runner/out/**",
    "next-env.d.ts",
    // Liquid Glass UI, copied verbatim from its registry (MIT); updated by re-adding, not edited.
    "src/components/liquid-glass/**",
  ]),
  // Disable ESLint rules that conflict with Prettier (must stay last).
  eslintConfigPrettier,
]);

export default eslintConfig;
