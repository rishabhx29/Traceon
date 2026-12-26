import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import AdmZip from 'adm-zip';
import { extractZipSafely, ZipValidationError } from '../src/lib/analyzer/zip.ts';

async function withTempDir(fn: (dir: string) => Promise<void>) {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'traceon-zip-test-'));
    try {
        await fn(dir);
    } finally {
        await fs.rm(dir, { recursive: true, force: true });
    }
}

describe('extractZipSafely', () => {
    it('extracts valid nested files safely', async () => {
        const zip = new AdmZip();
        zip.addFile('src/index.ts', Buffer.from('export const ok = true;\n'));
        zip.addFile('README.md', Buffer.from('# Hello\n'));

        await withTempDir(async (dir) => {
            await extractZipSafely(zip.toBuffer(), dir);
            const content = await fs.readFile(path.join(dir, 'src', 'index.ts'), 'utf8');
            assert.equal(content, 'export const ok = true;\n');
        });
    });

    it('rejects Zip Slip path traversal entries', async () => {
        const zip = new AdmZip();
        zip.addFile('outside.txt', Buffer.from('pwned'));
        // Mutate raw entryName to simulate a crafted Zip Slip archive
        zip.getEntries()[0].entryName = '../outside.txt';

        await withTempDir(async (dir) => {
            await assert.rejects(
                () => extractZipSafely(zip.toBuffer(), dir),
                (err: unknown) => err instanceof ZipValidationError && err.status === 400,
            );
        });
    });

    it('rejects archives exceeding maxEntries', async () => {
        const zip = new AdmZip();
        zip.addFile('a.txt', Buffer.from('1'));
        zip.addFile('b.txt', Buffer.from('2'));
        zip.addFile('c.txt', Buffer.from('3'));

        await withTempDir(async (dir) => {
            await assert.rejects(
                () => extractZipSafely(zip.toBuffer(), dir, { maxEntries: 2 }),
                (err: unknown) => err instanceof ZipValidationError && err.status === 413,
            );
        });
    });

    it('rejects archives exceeding maxUncompressedBytes', async () => {
        const zip = new AdmZip();
        zip.addFile('big.txt', Buffer.alloc(1024, 'a'));

        await withTempDir(async (dir) => {
            await assert.rejects(
                () => extractZipSafely(zip.toBuffer(), dir, { maxUncompressedBytes: 512 }),
                (err: unknown) => err instanceof ZipValidationError && err.status === 413,
            );
        });
    });
});
