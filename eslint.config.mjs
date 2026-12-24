import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "coverage/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    files: ["src/modules/**/*.{ts,tsx}", "src/app/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/modules/*/repository",
                "@/modules/*/repository/*",
                "@/modules/*/service",
                "@/modules/*/service/*",
                "@/modules/*/actions",
                "@/modules/*/actions/*",
                "@/modules/*/schemas",
                "@/modules/*/schemas/*",
              ],
              message:
                "Respect module boundaries: import from the module public contract '@/modules/<name>' (index.ts) instead of deep internal files.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
