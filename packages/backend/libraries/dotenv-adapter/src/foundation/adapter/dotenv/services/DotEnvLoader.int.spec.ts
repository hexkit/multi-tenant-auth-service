import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { DotEnvLoader } from './DotEnvLoader.js';

const CACHE_ENV_KEY: string = 'DOTENV_ADAPTER_CACHE';
const FILE_ENV_KEY: string = 'DOTENV_ADAPTER_FROM_FILE';
const PRESENT_ENV_KEY: string = 'DOTENV_ADAPTER_PRESENT';
const PROCESS_ENV_KEY: string = 'DOTENV_ADAPTER_FROM_PROCESS';
const QUIET_ENV_KEY: string = 'DOTENV_CONFIG_QUIET';

class PassthroughDotEnvLoader extends DotEnvLoader<
  Record<string, string | undefined>
> {
  readonly #shouldParseEnvFile: boolean;

  constructor(path: string, shouldParseEnvFile: boolean) {
    super(path);

    this.#shouldParseEnvFile = shouldParseEnvFile;
  }

  protected override _parseEnv(
    env: Record<string, string | undefined>,
  ): Record<string, string | undefined> {
    return env;
  }

  protected override _shouldParseEnvFile(): boolean {
    return this.#shouldParseEnvFile;
  }
}

describe(DotEnvLoader, () => {
  let directoryFixture: string;
  let previousQuiet: string | undefined;

  beforeAll(() => {
    previousQuiet = process.env[QUIET_ENV_KEY];
    process.env[QUIET_ENV_KEY] = 'true';
    directoryFixture = mkdtempSync(path.join(tmpdir(), 'dotenv-adapter-'));
  });

  afterAll(() => {
    if (previousQuiet === undefined) {
      Reflect.deleteProperty(process.env, QUIET_ENV_KEY);
    } else {
      process.env[QUIET_ENV_KEY] = previousQuiet;
    }

    rmSync(directoryFixture, {
      force: true,
      recursive: true,
    });
  });

  describe('.env', () => {
    describe('when called, and the env file exists, and env file parsing is enabled', () => {
      let envFilePath: string;

      let loader: PassthroughDotEnvLoader;

      let result: Record<string, string | undefined>;

      beforeAll(() => {
        envFilePath = path.join(directoryFixture, 'present.env');

        Reflect.deleteProperty(process.env, PRESENT_ENV_KEY);

        writeFileSync(envFilePath, `${PRESENT_ENV_KEY}=from-file\n`, 'utf8');

        loader = new PassthroughDotEnvLoader(envFilePath, true);
        result = loader.env;
      });

      afterAll(() => {
        Reflect.deleteProperty(process.env, PRESENT_ENV_KEY);
      });

      it('should return the env file values', () => {
        expect(result).toStrictEqual({
          [PRESENT_ENV_KEY]: 'from-file',
        });
      });
    });

    describe('when called, and the env file does not exist, and env file parsing is enabled', () => {
      let loader: PassthroughDotEnvLoader;

      let result: Record<string, string | undefined>;

      beforeAll(() => {
        loader = new PassthroughDotEnvLoader(
          path.join(directoryFixture, 'missing.env'),
          true,
        );
        result = loader.env;
      });

      it('should return an empty env', () => {
        expect(result).toStrictEqual({});
      });
    });

    describe('when called, and env file parsing is disabled', () => {
      let envFilePath: string;

      let loader: PassthroughDotEnvLoader;

      let result: Record<string, string | undefined>;

      beforeAll(() => {
        envFilePath = path.join(directoryFixture, 'disabled.env');

        Reflect.deleteProperty(process.env, FILE_ENV_KEY);
        process.env[PROCESS_ENV_KEY] = 'from-process';

        writeFileSync(envFilePath, `${FILE_ENV_KEY}=from-file\n`, 'utf8');

        loader = new PassthroughDotEnvLoader(envFilePath, false);
        result = loader.env;
      });

      afterAll(() => {
        Reflect.deleteProperty(process.env, FILE_ENV_KEY);
        Reflect.deleteProperty(process.env, PROCESS_ENV_KEY);
      });

      it('should return process.env', () => {
        expect(result).toBe(process.env);
      });

      it('should keep the process env value', () => {
        expect(result[PROCESS_ENV_KEY]).toBe('from-process');
      });

      it('should not load the env file', () => {
        expect(result[FILE_ENV_KEY]).toBeUndefined();
      });
    });

    describe('when called again, and the env was already loaded', () => {
      let envFilePath: string;

      let loader: PassthroughDotEnvLoader;

      let firstResult: Record<string, string | undefined>;
      let secondResult: Record<string, string | undefined>;

      beforeAll(() => {
        envFilePath = path.join(directoryFixture, 'cached.env');

        Reflect.deleteProperty(process.env, CACHE_ENV_KEY);

        writeFileSync(envFilePath, `${CACHE_ENV_KEY}=first\n`, 'utf8');

        loader = new PassthroughDotEnvLoader(envFilePath, true);
        firstResult = loader.env;

        writeFileSync(envFilePath, `${CACHE_ENV_KEY}=second\n`, 'utf8');

        secondResult = loader.env;
      });

      afterAll(() => {
        Reflect.deleteProperty(process.env, CACHE_ENV_KEY);
      });

      it('should return the cached env', () => {
        expect(firstResult).toStrictEqual({
          [CACHE_ENV_KEY]: 'first',
        });
        expect(secondResult).toBe(firstResult);
      });
    });
  });

  describe('.load', () => {
    describe('when called after the env file changes', () => {
      let envFilePath: string;

      let loader: PassthroughDotEnvLoader;

      let firstResult: Record<string, string | undefined>;
      let secondResult: Record<string, string | undefined>;

      beforeAll(() => {
        envFilePath = path.join(directoryFixture, 'reload.env');

        Reflect.deleteProperty(process.env, CACHE_ENV_KEY);

        writeFileSync(envFilePath, `${CACHE_ENV_KEY}=first\n`, 'utf8');

        loader = new PassthroughDotEnvLoader(envFilePath, true);
        firstResult = loader.env;

        writeFileSync(envFilePath, `${CACHE_ENV_KEY}=second\n`, 'utf8');

        loader.load();
        secondResult = loader.env;
      });

      afterAll(() => {
        Reflect.deleteProperty(process.env, CACHE_ENV_KEY);
      });

      it('should replace the cached env', () => {
        expect(firstResult).toStrictEqual({
          [CACHE_ENV_KEY]: 'first',
        });
        expect(secondResult).toStrictEqual({
          [CACHE_ENV_KEY]: 'second',
        });
      });
    });
  });
});
