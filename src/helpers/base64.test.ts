import { describe, expect, it } from 'vitest';
import { mkdtemp, writeFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { bufferToBase64Url, imageFilePathToBase64Url } from './base64';

describe('base64 helpers', () => {
  it('converts a buffer to a png data URL', () => {
    const buf = Buffer.from('hello');
    expect(bufferToBase64Url(buf)).toBe(
      `data:image/png;base64,${buf.toString('base64')}`
    );
  });

  it('converts jpg file path to jpeg data URL', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'micro-agent-base64-'));
    try {
      const filePath = join(dir, 'sample.jpg');
      await writeFile(filePath, Buffer.from('img'));
      const url = await imageFilePathToBase64Url(filePath);
      expect(url).toBe(
        `data:image/jpeg;base64,${Buffer.from('img').toString('base64')}`
      );
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
