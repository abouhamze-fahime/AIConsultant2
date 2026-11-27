import javascript from "@eslint/js";
import next from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import typescript from "typescript-eslint";

export default defineConfig([
  globalIgnores([".local-tools/", ".next/", "out/", "next-env.d.ts"]),
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [javascript.configs.recommended],
  },
  {
    files: ["**/*.{ts,tsx,mts}"],
    extends: [typescript.configs.recommended],
  },
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    extends: [next.configs["core-web-vitals"], reactHooks.configs.flat.recommended],
  },
]);
