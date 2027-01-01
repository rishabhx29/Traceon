import { NextResponse } from 'next/server';
import AnalysisResult from '@/lib/db/models/AnalysisResult';
import { getCriticalModuleIds } from '@/lib/analyzer/graph/importance';
import { authorizeRepoAccess } from '@/lib/auth/repo-access';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ repoId: string }> }
) {
    try {
        const resolvedParams = await params;
        const auth = await authorizeRepoAccess(resolvedParams.repoId, req);
        if (!auth.ok) {
            return auth.response;
        }
        const { repo } = auth;

        // Fetch graph data with lean() for performance
        const analysis = await AnalysisResult.findOne({ repositoryId: resolvedParams.repoId }).lean();

        if (!analysis) {
            return NextResponse.json({
                status: repo.status,
                message: 'Analysis data not yet ready or failed.'
            }, { status: 404 });
        }

        const metrics = {
            ...analysis.metrics,
            criticalModules: getCriticalModuleIds(analysis.nodes ?? [], analysis.edges ?? []),
        };

        return NextResponse.json({
            success: true,
            status: repo.status,
            data: {
                nodes: analysis.nodes,
                edges: analysis.edges,
                metrics,
                history: analysis.history
            }
        }, { status: 200 });

    } catch (error: unknown) {
        console.error('Failed to fetch graph data:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
