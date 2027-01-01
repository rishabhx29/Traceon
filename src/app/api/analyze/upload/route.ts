import { NextResponse } from 'next/server';
import { after } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db/connection';
import Repository from '@/lib/db/models/Repository';
import { runAnalysisPipeline } from '@/lib/analyzer/pipeline';
import { extractZipSafely, ZipValidationError } from '@/lib/analyzer/zip';
import { rateLimit } from '@/lib/rate-limit';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

export const maxDuration = 60;

const MAX_UPLOAD_ZIP_BYTES = 25 * 1024 * 1024; // 25 MB compressed ZIP limit

export async function POST(req: Request) {
    let extractPath: string | null = null;
    try {
        // Rate Limiting (5 uploads per minute per IP)
        const ip = req.headers.get('x-forwarded-for') ?? '127.0.0.1';
        const rateLimitResult = await rateLimit(`upload:${ip}`, 5, 60 * 1000);

        if (!rateLimitResult.success) {
            return NextResponse.json(
                { message: 'Too Many Requests. Please try again later.' },
                {
                    status: 429,
                    headers: {
                        'X-RateLimit-Limit': rateLimitResult.limit.toString(),
                        'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
                        'X-RateLimit-Reset': rateLimitResult.reset.toString(),
                    },
                }
            );
        }

        const session = await getServerSession(authOptions);

        // Parse the multipart form data
        const formData = await req.formData();
        const file = formData.get('file') as File | null;
        const clientSessionId = formData.get('sessionId') as string | null;

        if (!file) {
            return NextResponse.json({ message: 'ZIP file is required' }, { status: 400 });
        }

        if (!file.name.toLowerCase().endsWith('.zip')) {
            return NextResponse.json({ message: 'Must be a valid ZIP file' }, { status: 400 });
        }

        if (file.size > MAX_UPLOAD_ZIP_BYTES) {
            return NextResponse.json(
                { message: 'ZIP file must be under 25MB.' },
                { status: 413 }
            );
        }

        // Convert file to Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        if (buffer.byteLength > MAX_UPLOAD_ZIP_BYTES) {
            return NextResponse.json(
                { message: 'ZIP file must be under 25MB.' },
                { status: 413 }
            );
        }

        // Prep temp directory and extract safely (Zip-Slip + ZIP-bomb protected)
        const uniqueId = uuidv4();
        extractPath = path.join(os.tmpdir(), `traceon-repo-${uniqueId}`);
        await fs.mkdir(extractPath, { recursive: true });
        await extractZipSafely(buffer, extractPath);

        // Connect to database
        await dbConnect();

        // Generate or use existing sessionId for guest users
        const sessionId = session?.user?.id ? null : (clientSessionId || uuidv4());
        const userId = session?.user?.id || null;

        // Strip ".zip" for repo name
        const cleanName = path.basename(file.name).replace(/\.zip$/i, '') || 'uploaded-repo';

        // Create the initial repository record
        const repository = await Repository.create({
            userId,
            repoUrl: 'local-upload',
            name: cleanName,
            owner: 'uploaded-zip',
            status: 'pending',
            analysisVersion: 2,
            sessionId,
        });

        const repoExtractPath = extractPath;
        const cleanupFunction = async () => {
            try {
                await fs.rm(repoExtractPath, { recursive: true, force: true });
            } catch (err) {
                console.error('Failed to cleanup extracted zip directory', err);
            }
        };

        // Ownership of temp dir transferred to pipeline cleanup
        extractPath = null;

        // Use after() to run the pipeline after the response is sent
        after(async () => {
            try {
                await dbConnect();
                await runAnalysisPipeline(repository._id.toString(), repoExtractPath, 'local-upload', cleanupFunction);
            } catch (err) {
                console.error('Background analysis failed for ZIP payload:', err);
                try {
                    await Repository.findByIdAndUpdate(repository._id, {
                        status: 'failed',
                        errorMessage: err instanceof Error ? err.message : 'Unknown error'
                    });
                } catch { }
                await cleanupFunction();
            }
        });

        return NextResponse.json({
            success: true,
            repositoryId: repository._id,
            sessionId,
        }, { status: 202 });

    } catch (error: unknown) {
        if (extractPath) {
            await fs.rm(extractPath, { recursive: true, force: true }).catch(() => { });
        }
        if (error instanceof ZipValidationError) {
            return NextResponse.json({ message: error.message }, { status: error.status });
        }
        console.error('Analyze upload error:', error);
        const msg = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ message: 'Internal server error', error: msg }, { status: 500 });
    }
}
