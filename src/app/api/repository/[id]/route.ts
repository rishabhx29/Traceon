import { NextResponse } from 'next/server';
import { authorizeRepoAccess } from '@/lib/auth/repo-access';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const id = (await params).id;
        const auth = await authorizeRepoAccess(id, req);
        if (!auth.ok) {
            return auth.response;
        }

        return NextResponse.json({ success: true, repository: auth.repo }, { status: 200 });

    } catch (error: unknown) {
        console.error('Fetch repository error:', error);
        const msg = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json({ message: 'Internal server error', error: msg }, { status: 500 });
    }
}
