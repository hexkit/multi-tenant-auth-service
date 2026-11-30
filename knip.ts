import { type KnipConfig, type WorkspaceProjectConfig } from "knip";

const defaultWorkspaceProjectConfig: WorkspaceProjectConfig & {
  entry: string[];
  ignoreDependencies: string[];
  project: string[];
} = {
  entry: [
    "{index,cli,main}.{js,cjs,mjs,jsx,ts,cts,mts,tsx}",
    "src/{index,cli,main}.{js,cjs,mjs,jsx,ts,cts,mts,tsx}",
    "**/?(*.)+(spec|spec-d).[jt]s?(x)",
  ],
  ignoreDependencies: [],
  project: ["**/*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}!", "!**/__mocks__"],
};

export default {
  commitlint: {
    config: "config/commitlint/commitlint.config.js",
  },
  prisma: {
    config: [],
  },
  workspaces: {
    ".": {
      entry: [],
      ignoreDependencies: ["@hexkit/instructions"],
      project: [],
    },
    "packages/backend/apps/*/*": defaultWorkspaceProjectConfig,
    "packages/backend/libraries/*": defaultWorkspaceProjectConfig,
    "packages/backend/apps/auth/prisma-adapter": {
      ...defaultWorkspaceProjectConfig,
      entry: [...defaultWorkspaceProjectConfig.entry, "generated/**/*.js", "src/bin/**/*.ts"],
      ignoreDependencies: [
        ...defaultWorkspaceProjectConfig.ignoreDependencies,
        "@prisma/client",
        "dotenv",
      ],
      ignoreFiles: ["prisma.config.ts"],
    },
    "packages/backend/tools/*": defaultWorkspaceProjectConfig,
    "packages/backend/services/*": defaultWorkspaceProjectConfig,
    "packages/backend/services/auth-rest-api": {
      ...defaultWorkspaceProjectConfig,
      entry: [...defaultWorkspaceProjectConfig.entry, "src/app/scripts/**/*.mts"],
    },
    "packages/libraries/*": defaultWorkspaceProjectConfig,
  },
} satisfies KnipConfig;
