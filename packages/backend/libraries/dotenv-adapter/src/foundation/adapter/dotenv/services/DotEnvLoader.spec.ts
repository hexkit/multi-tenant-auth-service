import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('dotenv'));

import { config, type DotenvConfigOutput } from 'dotenv';

import { DotEnvLoader } from './DotEnvLoader.js';

interface ParsedEnvFixture {
  value: string;
}

class TestDotEnvLoader extends DotEnvLoader<ParsedEnvFixture> {
  readonly #parseEnvMock: Mock<
    (env: Record<string, string | undefined>) => ParsedEnvFixture
  >;

  readonly #shouldParseEnvFileMock: Mock<() => boolean>;

  constructor(
    path: string,
    parseEnvMock: Mock<
      (env: Record<string, string | undefined>) => ParsedEnvFixture
    >,
    shouldParseEnvFileMock: Mock<() => boolean>,
  ) {
    super(path);

    this.#parseEnvMock = parseEnvMock;
    this.#shouldParseEnvFileMock = shouldParseEnvFileMock;
  }

  protected override _parseEnv(
    env: Record<string, string | undefined>,
  ): ParsedEnvFixture {
    return this.#parseEnvMock(env);
  }

  protected override _shouldParseEnvFile(): boolean {
    return this.#shouldParseEnvFileMock();
  }
}

function buildDotenvError(
  message: string,
): NonNullable<DotenvConfigOutput['error']> {
  const error: NonNullable<DotenvConfigOutput['error']> = Object.assign(
    new Error(message),
    {
      code: 'ENOENT',
    },
  );

  return error;
}

describe(DotEnvLoader, () => {
  let pathFixture: string;
  let parseEnvMock: Mock<
    (env: Record<string, string | undefined>) => ParsedEnvFixture
  >;
  let shouldParseEnvFileMock: Mock<() => boolean>;

  beforeAll(() => {
    pathFixture = '/tmp/dotenv-adapter.spec.env';
    parseEnvMock =
      vitest.fn<
        (env: Record<string, string | undefined>) => ParsedEnvFixture
      >();
    shouldParseEnvFileMock = vitest.fn<() => boolean>();
  });

  describe('.env', () => {
    describe('when called, and env file parsing is enabled, and dotenv.config() returns a parsed env', () => {
      let parsedEnvFixture: Record<string, string>;
      let parsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        parsedEnvFixture = {
          EXAMPLE_KEY: 'example-value',
        };
        parsedResultFixture = {
          value: 'parsed-result',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);
        parseEnvMock.mockReturnValue(parsedResultFixture);

        vitest.mocked(config).mockReturnValue({
          parsed: parsedEnvFixture,
        });

        result = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call _shouldParseEnvFile()', () => {
        expect(shouldParseEnvFileMock).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should call _parseEnv()', () => {
        expect(parseEnvMock).toHaveBeenCalledExactlyOnceWith(parsedEnvFixture);
      });

      it('should return the parsed env', () => {
        expect(result).toBe(parsedResultFixture);
      });
    });

    describe('when called, and env file parsing is enabled, and dotenv.config() returns a parsed env and an error', () => {
      let errorFixture: NonNullable<DotenvConfigOutput['error']>;
      let parsedEnvFixture: Record<string, string>;
      let parsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        errorFixture = buildDotenvError('dotenv failed');
        parsedEnvFixture = {
          EXAMPLE_KEY: 'example-value',
        };
        parsedResultFixture = {
          value: 'parsed-result',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);
        parseEnvMock.mockReturnValue(parsedResultFixture);

        vitest.mocked(config).mockReturnValue({
          error: errorFixture,
          parsed: parsedEnvFixture,
        });

        result = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should call _parseEnv()', () => {
        expect(parseEnvMock).toHaveBeenCalledExactlyOnceWith(parsedEnvFixture);
      });

      it('should return the parsed env', () => {
        expect(result).toBe(parsedResultFixture);
      });
    });

    describe('when called, and env file parsing is enabled, and dotenv.config() returns an error and no parsed env', () => {
      let errorFixture: NonNullable<DotenvConfigOutput['error']>;

      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        errorFixture = buildDotenvError('dotenv failed');

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);

        vitest.mocked(config).mockReturnValue({
          error: errorFixture,
        });

        try {
          result = loader.env;
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should not call _parseEnv()', () => {
        expect(parseEnvMock).not.toHaveBeenCalled();
      });

      it('should throw the dotenv error', () => {
        expect(result).toBe(errorFixture);
      });
    });

    describe('when called, and env file parsing is enabled, and dotenv.config() returns neither an error nor a parsed env', () => {
      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);

        vitest.mocked(config).mockReturnValue({});

        try {
          result = loader.env;
        } catch (error: unknown) {
          result = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should not call _parseEnv()', () => {
        expect(parseEnvMock).not.toHaveBeenCalled();
      });

      it('should throw an error', () => {
        expect(result).toBeInstanceOf(Error);
        expect((result as Error).message).toBe(
          'Expected an error or a parse result',
        );
      });
    });

    describe('when called, and env file parsing is disabled', () => {
      let parsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        parsedResultFixture = {
          value: 'from-process',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(false);
        parseEnvMock.mockReturnValue(parsedResultFixture);

        result = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call _shouldParseEnvFile()', () => {
        expect(shouldParseEnvFileMock).toHaveBeenCalledExactlyOnceWith();
      });

      it('should not call dotenv.config()', () => {
        expect(config).not.toHaveBeenCalled();
      });

      it('should call _parseEnv()', () => {
        expect(parseEnvMock).toHaveBeenCalledExactlyOnceWith(process.env);
      });

      it('should return the parsed env', () => {
        expect(result).toBe(parsedResultFixture);
      });
    });

    describe('when called again, and the env was already loaded', () => {
      let parsedEnvFixture: Record<string, string>;
      let parsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        parsedEnvFixture = {
          EXAMPLE_KEY: 'example-value',
        };
        parsedResultFixture = {
          value: 'parsed-result',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);
        parseEnvMock.mockReturnValue(parsedResultFixture);

        vitest.mocked(config).mockReturnValue({
          parsed: parsedEnvFixture,
        });

        firstResult = loader.env;
        secondResult = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should call _parseEnv()', () => {
        expect(parseEnvMock).toHaveBeenCalledExactlyOnceWith(parsedEnvFixture);
      });

      it('should return the cached env', () => {
        expect(firstResult).toBe(parsedResultFixture);
        expect(secondResult).toBe(firstResult);
      });
    });
  });

  describe('.load', () => {
    describe('when called, and env file parsing is enabled, and dotenv.config() returns a parsed env', () => {
      let parsedEnvFixture: Record<string, string>;
      let parsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let result: unknown;

      beforeAll(() => {
        parsedEnvFixture = {
          EXAMPLE_KEY: 'example-value',
        };
        parsedResultFixture = {
          value: 'parsed-result',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);
        parseEnvMock.mockReturnValue(parsedResultFixture);

        vitest.mocked(config).mockReturnValue({
          parsed: parsedEnvFixture,
        });

        loader.load();
        result = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config()', () => {
        expect(config).toHaveBeenCalledExactlyOnceWith({
          path: pathFixture,
        });
      });

      it('should call _parseEnv()', () => {
        expect(parseEnvMock).toHaveBeenCalledExactlyOnceWith(parsedEnvFixture);
      });

      it('should cache the parsed env', () => {
        expect(result).toBe(parsedResultFixture);
      });
    });

    describe('when called again, and dotenv.config() returns a new parsed env', () => {
      let firstParsedEnvFixture: Record<string, string>;
      let secondParsedEnvFixture: Record<string, string>;
      let firstParsedResultFixture: ParsedEnvFixture;
      let secondParsedResultFixture: ParsedEnvFixture;

      let loader: TestDotEnvLoader;

      let firstResult: unknown;
      let secondResult: unknown;

      beforeAll(() => {
        firstParsedEnvFixture = {
          EXAMPLE_KEY: 'first-value',
        };
        secondParsedEnvFixture = {
          EXAMPLE_KEY: 'second-value',
        };
        firstParsedResultFixture = {
          value: 'first-result',
        };
        secondParsedResultFixture = {
          value: 'second-result',
        };

        loader = new TestDotEnvLoader(
          pathFixture,
          parseEnvMock,
          shouldParseEnvFileMock,
        );
        shouldParseEnvFileMock.mockReturnValue(true);
        parseEnvMock
          .mockReturnValueOnce(firstParsedResultFixture)
          .mockReturnValueOnce(secondParsedResultFixture);

        vitest
          .mocked(config)
          .mockReturnValueOnce({
            parsed: firstParsedEnvFixture,
          })
          .mockReturnValueOnce({
            parsed: secondParsedEnvFixture,
          });

        loader.load();
        firstResult = loader.env;

        loader.load();
        secondResult = loader.env;
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should call dotenv.config() twice', () => {
        expect(config).toHaveBeenCalledTimes(2);
        expect(config).toHaveBeenNthCalledWith(1, {
          path: pathFixture,
        });
        expect(config).toHaveBeenNthCalledWith(2, {
          path: pathFixture,
        });
      });

      it('should call _parseEnv() twice', () => {
        expect(parseEnvMock).toHaveBeenCalledTimes(2);
        expect(parseEnvMock).toHaveBeenNthCalledWith(1, firstParsedEnvFixture);
        expect(parseEnvMock).toHaveBeenNthCalledWith(2, secondParsedEnvFixture);
      });

      it('should replace the cached env', () => {
        expect(firstResult).toBe(firstParsedResultFixture);
        expect(secondResult).toBe(secondParsedResultFixture);
      });
    });
  });
});
