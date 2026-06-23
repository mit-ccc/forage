import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import pluginReact from "eslint-plugin-react";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import pluginQuery from "@tanstack/eslint-plugin-query";

const tsProjects = ["./forage/tsconfig.json"];

export default defineConfig([
  globalIgnores([
    "dist",
    "node_modules",
    "dist/**",
    "**/dist/**",
    "**/node_modules/**",
    "prettier.config.js",
  ]),
  tseslint.configs.strict,
  tseslint.configs.stylistic,
  pluginQuery.configs["flat/recommended"],
  {
    ...pluginReact.configs.flat.recommended,
    settings: {
      react: { version: "19.2.4" }, // Avoids auto-detection crash
    },
  },
  pluginReact.configs.flat["jsx-runtime"],
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    plugins: {
      js,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    extends: ["js/recommended"],
    languageOptions: {
      // ...pluginReact.configs.flat.recommended.languageOptions,
      globals: globals.browser,
      parserOptions: {
        project: ["./tsconfig.eslint.json", ...tsProjects],
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      "import/resolver": {
        typescript: {
          project: tsProjects,
        },
      },
    },
    rules: {
      "react/prop-types": "error",
      "no-unused-vars": "off",
      "no-empty-pattern": "warn",
      "@typescript-eslint/no-namespace": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": "warn",
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@tanstack/query/exhaustive-deps": "off",
      "react/function-component-definition": [
        2,
        {
          namedComponents: "function-expression",
          unnamedComponents: "function-expression",
        },
      ],
    },
  },
  {
    files: ["**/contexts/**", "**/api/client.tsx"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  eslintPluginPrettierRecommended,
]);
