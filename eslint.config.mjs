import { defineConfig, globalIgnores } from "eslint/config";
import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig([
  ...coreWebVitals,
  ...typescript,
  globalIgnores(["**/.next/**", "**/next-env.d.ts"]),
  { settings: { next: { rootDir: "apps/web/" } } },
  {
    files: ["apps/web/src/**/*.tsx"],
    ignores: ["apps/web/src/components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name=/^(button|table|select|details)$/]",
          message: "Use the shadcn component from @/components/ui instead.",
        },
        {
          selector: "Literal[value=/#[0-9a-fA-F]{3,8}\\b/]",
          message: "No hex colors. Use a theme token class like bg-primary.",
        },
        {
          selector: "TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b/]",
          message: "No hex colors. Use a theme token class like bg-primary.",
        },
      ],
    },
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/components/layout/legacy-styles",
              message: "legacy-styles was removed. Use theme tokens and shadcn components.",
            },
          ],
          patterns: [
            {
              regex: "/legacy/",
              message: "Do not import from a legacy path.",
            },
          ],
        },
      ],
    },
  },
]);
