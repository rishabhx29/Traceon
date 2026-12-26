import { NextResponse } from 'next/server';
import { getServerSession, type Session } from 'next-auth';
import mongoose from 'mongoose';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db/connection';
import Repository, { type IRepository } from '@/lib/db/models/Repository';

export interface RepoAccessCheckInput {
    repoUserId: string | null | undefined;
    repoSessionId: string | null | undefined;
    requestUserId: string | null | undefined;
    requestSessionId: string | null | undefined;
}

/**
 * Checks whether the caller owns the analyzed repository either via an
 * authenticated user ID or via a matching guest session ID on an unowned repo.
 */
export function hasRepoAccess({
    repoUserId,
    repoSessionId,
    requestUserId,
    requestSessionId,
}: RepoAccessCheckInput): boolean {
    if (repoUserId && requestUserId && repoUserId === requestUserId) {
        return true;
    }
    if (!repoUserId && repoSessionId && requestSessionId && repoSessionId === requestSessionId) {
        return true;
    }
    return false;
}

export function extractGuestSessionId(req: Request, bodySessionId?: unknown): string | null {
    const headerSession = req.headers.get('x-session-id')?.trim();
    if (headerSession) return headerSession;

    try {
        const querySession = new URL(req.url).searchParams.get('sessionId')?.trim();
        if (querySession) return querySession;
    } catch {
        // Ignore URL parsing errors for synthetic Request objects
    }

    if (typeof bodySessionId === 'string' && bodySessionId.trim()) {
        return bodySessionId.trim();
    }

    return null;
}

export type AuthorizeRepoResult =
    | { ok: true; repo: IRepository; session: Session | null }
    | { ok: false; response: NextResponse };

/**
 * Validates `repoId`, loads the Repository document, and enforces owner or
 * guest-session authorization across repository/graph API routes.
 */
export async function authorizeRepoAccess(
    repoId: string,
    req: Request,
): Promise<AuthorizeRepoResult> {
    if (!mongoose.Types.ObjectId.isValid(repoId)) {
        return {
            ok: false,
            response: NextResponse.json({ message: 'Invalid repository ID' }, { status: 400 }),
        };
    }

    await dbConnect();
    const session = await getServerSession(authOptions);
    const repo = await Repository.findById(repoId).lean<IRepository>();

    if (!repo) {
        return {
            ok: false,
            response: NextResponse.json({ message: 'Repository not found' }, { status: 404 }),
        };
    }

    const requestSessionId = extractGuestSessionId(req);
    const allowed = hasRepoAccess({
        repoUserId: repo.userId?.toString() ?? null,
        repoSessionId: repo.sessionId ?? null,
        requestUserId: session?.user?.id ?? null,
        requestSessionId,
    });

    if (!allowed) {
        return {
            ok: false,
            response: NextResponse.json(
                { message: 'Unauthorized access to repository data' },
                { status: 401 },
            ),
        };
    }

    return { ok: true, repo, session };
}
