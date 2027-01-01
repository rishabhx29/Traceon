import path from 'path';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import { extractZipSafely } from '@/lib/analyzer/zip';

export interface CloneResult {
    repoPath: string;
    cleanup: () => Promise<void>;
}

const MAX_REMOTE_ZIP_BYTES = 50 * 1024 * 1024; // 50 MB limit for codeload archive
const CLONE_TIMEOUT_MS = 25_000;

/**
 * Downloads a GitHub repository as a ZIP via codeload.github.com and extracts it.
 * Uses the direct download URL (no API, no redirects, no rate limits for public repos).
 * Extracts with adm-zip (pure JS, no native dependencies).
 */
export async function cloneRepository(repoUrl: string, commit: string = 'HEAD'): Promise<CloneResult> {
    const tempDir = path.join(os.tmpdir(), `traceon-${uuidv4()}`);

    try {
        await fs.mkdir(tempDir, { recursive: true });

        // Parse owner/repo from the GitHub URL
        // A repository name can have dots (e.g. Portfolio-2.0). 
        // Using `([^/]+)` to grab the entire repo name. If there's `.git`, strip it.
        const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
        if (!match) {
            throw new Error('Invalid GitHub URL format');
        }
        const [, owner, rawRepo] = match;
        const repo = rawRepo.replace(/\.git$/, '');

        // Direct download URL — no API calls, no redirects, no rate limits
        const zipUrl = `https://codeload.github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/zip/${encodeURIComponent(commit)}`;

        console.log(`[Traceon] Downloading: ${zipUrl}`);

        const response = await fetch(zipUrl, {
            headers: { 'User-Agent': 'Traceon-Analyzer' },
            signal: AbortSignal.timeout(CLONE_TIMEOUT_MS),
        });

        if (!response.ok) {
            const errorText = await response.text().catch(() => '');
            throw new Error(
                `Download failed (${response.status}): ${response.statusText}. ` +
                `Check that https://github.com/${owner}/${repo} exists and is public. ${errorText}`
            );
        }

        const contentLength = Number(response.headers.get('content-length') ?? 0);
        if (contentLength > MAX_REMOTE_ZIP_BYTES) {
            throw new Error(`Repository archive exceeds maximum allowed size (${MAX_REMOTE_ZIP_BYTES / (1024 * 1024)} MB)`);
        }

        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        if (buffer.byteLength > MAX_REMOTE_ZIP_BYTES) {
            throw new Error(`Repository archive exceeds maximum allowed size (${MAX_REMOTE_ZIP_BYTES / (1024 * 1024)} MB)`);
        }

        await extractZipSafely(buffer, tempDir);

        // GitHub ZIPs contain a single root folder: {repo}-{branch}/
        // Find it and use it as the repo path, or use tempDir if flat
        const entries = await fs.readdir(tempDir, { withFileTypes: true });
        const dirs = entries.filter(e => e.isDirectory());

        let repoPath = tempDir;
        if (dirs.length === 1 && entries.filter(e => e.isFile()).length === 0) {
            // Single root directory (standard GitHub ZIP layout)
            repoPath = path.join(tempDir, dirs[0].name);
        }

        console.log(`[Traceon] Extracted to: ${repoPath}`);

        const cleanup = async () => {
            try {
                await fs.rm(tempDir, { recursive: true, force: true });
            } catch (err) {
                console.error(`Failed to cleanup directory ${tempDir}:`, err);
            }
        };

        return { repoPath, cleanup };
    } catch (error) {
        // Cleanup on failure
        try { await fs.rm(tempDir, { recursive: true, force: true }); } catch { }

        throw new Error(
            `Failed to clone repository: ${error instanceof Error ? error.message : String(error)}`
        );
    }
}
