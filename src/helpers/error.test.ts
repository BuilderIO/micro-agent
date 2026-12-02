import { describe, expect, it, vi, afterEach } from 'vitest';
import { KnownError, handleCliError } from './error';

describe('handleCliError', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not log bug report instructions for KnownError', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    handleCliError(new KnownError('expected error'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('logs bug report instructions for unexpected Error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    handleCliError(new Error('unexpected failure'));
    expect(spy).toHaveBeenCalled();
    const output = spy.mock.calls.flat().join('\n');
    expect(output).toContain('Please open a Bug report');
  });

  it('does not log for non-Error values', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    handleCliError('string error');
    expect(spy).not.toHaveBeenCalled();
  });
});
