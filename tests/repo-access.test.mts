import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractGuestSessionId, hasRepoAccess } from '../src/lib/auth/repo-access-core.ts';

describe('hasRepoAccess', () => {
    it('allows authenticated owner of repository', () => {
        assert.equal(
            hasRepoAccess({
                repoUserId: 'user-123',
                repoSessionId: null,
                requestUserId: 'user-123',
                requestSessionId: null,
            }),
            true,
        );
    });

    it('denies different authenticated user even if guest session matches', () => {
        assert.equal(
            hasRepoAccess({
                repoUserId: 'user-123',
                repoSessionId: 'guest-abc',
                requestUserId: 'user-999',
                requestSessionId: 'guest-abc',
            }),
            false,
        );
    });

    it('allows guest with matching sessionId on unowned repository', () => {
        assert.equal(
            hasRepoAccess({
                repoUserId: null,
                repoSessionId: 'guest-abc',
                requestUserId: null,
                requestSessionId: 'guest-abc',
            }),
            true,
        );
    });

    it('denies unauthenticated request with missing or mismatched sessionId', () => {
        assert.equal(
            hasRepoAccess({
                repoUserId: null,
                repoSessionId: 'guest-abc',
                requestUserId: null,
                requestSessionId: 'guest-xyz',
            }),
            false,
        );
        assert.equal(
            hasRepoAccess({
                repoUserId: null,
                repoSessionId: null,
                requestUserId: null,
                requestSessionId: 'guest-abc',
            }),
            false,
        );
    });
});

describe('extractGuestSessionId', () => {
    it('prefers x-session-id header over query param and body', () => {
        const req = new Request('https://traceon.local/api/graph/123?sessionId=from-query', {
            headers: { 'x-session-id': 'from-header' },
        });
        assert.equal(extractGuestSessionId(req, 'from-body'), 'from-header');
    });

    it('falls back to query param and then body sessionId', () => {
        const reqWithQuery = new Request('https://traceon.local/api/graph/123?sessionId=from-query');
        assert.equal(extractGuestSessionId(reqWithQuery, 'from-body'), 'from-query');

        const reqPlain = new Request('https://traceon.local/api/ai/chat');
        assert.equal(extractGuestSessionId(reqPlain, 'from-body'), 'from-body');
        assert.equal(extractGuestSessionId(reqPlain, '   '), null);
    });
});
