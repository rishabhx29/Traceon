/**
 * Reads the anonymous browser session identifier stored when a guest starts an
 * analysis so subsequent graph/panel requests can prove guest ownership.
 */
export function getGuestSessionId(): string | null {
    if (typeof window === 'undefined') return null;
    try {
        return localStorage.getItem('traceon_guest_session');
    } catch {
        return null;
    }
}

export function withGuestSessionHeaders(headers: Record<string, string> = {}): Record<string, string> {
    const sessionId = getGuestSessionId();
    if (!sessionId) return headers;
    return {
        ...headers,
        'x-session-id': sessionId,
    };
}
