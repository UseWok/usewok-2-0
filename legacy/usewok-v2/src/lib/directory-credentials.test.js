import { describe, expect, test } from 'bun:test';
import { clientEmailLocal, directoryLogin } from '../../supabase/functions/_shared/directory-credentials.js';

const env = { DIRECTORY_SAASHUB_PASSWORD: 'p1', DIRECTORY_HUNT0_EMAIL: 'e2', DIRECTORY_HUNT0_PASSWORD: 'p2' };
const get = (n) => env[n];

describe('directory sign-in rule', () => {
  test('generated directories use {client}@usewok.com, never the directory name', () => {
    const l = directoryLogin('SAASHUB', 'Renderly', get);
    expect(l.email).toBe('renderly@usewok.com');
    expect(l.email).not.toContain('saashub');
    expect(l.accountExists).toBe(false);
  });
  test('client names are normalized into a valid address', () => {
    expect(clientEmailLocal('Café Œuvre & Co.')).toBe('cafe-uvre-co');
    expect(clientEmailLocal('  Phil Duong ')).toBe('phil-duong');
  });
  test('directories with their own account keep their exact secrets', () => expect(directoryLogin('HUNT0', 'Renderly', get)).toMatchObject({ mode: 'specific', emailSecret: 'DIRECTORY_HUNT0_EMAIL' }));
  test('Clapstorm and WebCatalog are always manual', () => {
    expect(directoryLogin('CLAPSTORM', 'Renderly', get).mode).toBe('manual');
    expect(directoryLogin('WEBCATALOG', 'Renderly', get).mode).toBe('manual');
  });
  test('a missing secret stops the job instead of using a literal', () => expect(() => directoryLogin('TRACXN', 'Renderly', get)).toThrow('DIRECTORY_TRACXN_PASSWORD'));
});
