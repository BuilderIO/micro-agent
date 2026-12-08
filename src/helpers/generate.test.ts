import { readFile } from 'fs/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KnownError } from './error';
import { generate } from './generate';
import { getCompletion } from './llm';
import type { RunOptions } from './run';

vi.mock('fs/promises', () => ({ readFile: vi.fn() }));
vi.mock('./llm', () => ({ getCompletion: vi.fn() }));

const options: RunOptions = {
  outputFile: 'sample.ts',
  promptFile: 'sample.prompt.md',
  testCommand: 'node test-runner.cjs',
  testFile: '',
  lastRunError: 'The fixture failed',
  threadId: '',
  visual: '',
};

describe('generate', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('asks for a test file if none was discovered', async () => {
    const result = generate(options);

    await expect(result).rejects.toBeInstanceOf(KnownError);
    await expect(result).rejects.toThrow('--test-file <path>');
    expect(readFile).not.toHaveBeenCalled();
    expect(getCompletion).not.toHaveBeenCalled();
  });

  it('reports a missing explicitly provided test file', async () => {
    vi.mocked(readFile).mockRejectedValueOnce(
      Object.assign(new Error('No such file'), { code: 'ENOENT' })
    );

    const result = generate({ ...options, testFile: 'missing.test.ts' });

    await expect(result).rejects.toBeInstanceOf(KnownError);
    await expect(result).rejects.toThrow('"missing.test.ts" was not found');
    expect(getCompletion).not.toHaveBeenCalled();
  });

  it('passes a readable test file to the model', async () => {
    vi.mocked(readFile).mockResolvedValueOnce('expect(sample).toBe(1);');
    vi.mocked(readFile).mockResolvedValue('');
    vi.mocked(getCompletion).mockResolvedValue('export const sample = 1;');

    await expect(
      generate({ ...options, testFile: 'sample.test.ts' })
    ).resolves.toBe('export const sample = 1;');
    expect(getCompletion).toHaveBeenCalledWith(
      expect.objectContaining({
        messages: expect.arrayContaining([
          expect.objectContaining({
            role: 'user',
            content: expect.stringContaining('expect(sample).toBe(1);'),
          }),
        ]),
      })
    );
  });
});
