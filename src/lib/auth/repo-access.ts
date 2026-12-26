import { NextResponse } from 'next/server';
import { getServerSession, type Session } from 'next-auth';
import mongoose from 'mongoose';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db/connection';
import Repository, { type IRepository } from '@/lib/db/models/Repository';
import { extractGuestSessionId, hasRepoAccess } from '@/lib/auth/repo-access-core';

export { extractGuestSessionId, hasRepoAccess, type RepoAccessCheckInput } from '@/lib/auth/repo-access-core';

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
