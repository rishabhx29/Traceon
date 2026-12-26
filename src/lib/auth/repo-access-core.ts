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
