import fs from 'node:fs/promises';
import path from 'node:path';
import AdmZip from 'adm-zip';

export const MAX_ZIP_ENTRIES = 5000;
export const MAX_UNCOMPRESSED_ZIP_BYTES = 50 * 1024 * 1024; // 50 MB

export class ZipValidationError extends Error {
    readonly status: number;

    constructor(message: string, status: number = 400) {
        super(message);
        this.name = 'ZipValidationError';
        this.status = status;
    }
}

export interface SafeZipOptions {
    maxEntries?: number;
    maxUncompressedBytes?: number;
}

/**
 * Safely extracts a ZIP buffer or file path into `extractPath` while preventing
 * Zip Slip path traversal, excessive entry counts, and decompression bombs.
 */
export async function extractZipSafely(
    zipSource: Buffer | string,
    extractPath: string,
    options: SafeZipOptions = {},
): Promise<void> {
    const maxEntries = options.maxEntries ?? MAX_ZIP_ENTRIES;
    const maxUncompressedBytes = options.maxUncompressedBytes ?? MAX_UNCOMPRESSED_ZIP_BYTES;

    const resolvedRoot = path.resolve(extractPath);
    const rootPrefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : resolvedRoot + path.sep;

    const zip = new AdmZip(zipSource);
    const zipEntries = zip.getEntries();

    if (zipEntries.length > maxEntries) {
        throw new ZipValidationError(
            `ZIP archive contains too many entries (${zipEntries.length} > ${maxEntries})`,
            413,
        );
    }

    let totalUncompressedBytes = 0;

    for (const entry of zipEntries) {
        const resolvedPath = path.resolve(resolvedRoot, entry.entryName);
        if (!resolvedPath.startsWith(rootPrefix) && resolvedPath !== resolvedRoot) {
            throw new ZipValidationError('Zip Slip path traversal detected', 400);
        }

        // Reject Unix symlinks stored in external file attributes (S_IFLNK = 0o120000)
        const unixMode = (entry.header.attr >>> 16) & 0o170000;
        if (unixMode === 0o120000) {
            throw new ZipValidationError('Symbolic links in ZIP archives are not allowed', 400);
        }

        if (entry.isDirectory) {
            await fs.mkdir(resolvedPath, { recursive: true });
            continue;
        }

        const declaredSize = entry.header.size;
        if (declaredSize > 0 && totalUncompressedBytes + declaredSize > maxUncompressedBytes) {
            throw new ZipValidationError(
                `Extracted archive exceeds maximum allowed size (${Math.round(maxUncompressedBytes / (1024 * 1024))} MB)`,
                413,
            );
        }

        const data = entry.getData();
        totalUncompressedBytes += data.byteLength;

        if (totalUncompressedBytes > maxUncompressedBytes) {
            throw new ZipValidationError(
                `Extracted archive exceeds maximum allowed size (${Math.round(maxUncompressedBytes / (1024 * 1024))} MB)`,
                413,
            );
        }

        await fs.mkdir(path.dirname(resolvedPath), { recursive: true });
        await fs.writeFile(resolvedPath, data);
    }
}
