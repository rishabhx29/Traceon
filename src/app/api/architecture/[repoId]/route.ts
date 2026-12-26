import { NextResponse } from 'next/server';
import AnalysisResult from '@/lib/db/models/AnalysisResult';
import { generateArchitectureSummary } from '@/lib/analyzer/graph/summarize';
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

        const analysis = await AnalysisResult.findOne({ repositoryId: resolvedParams.repoId }).lean();
        if (!analysis) {
            return NextResponse.json({ message: 'Analysis data not found' }, { status: 404 });
        }

        const { nodes, edges, metrics } = analysis;
        const markdown = generateArchitectureSummary(nodes, edges, metrics, repo.name);

        return NextResponse.json({
            success: true,
            data: {
                markdown,
                repoName: repo.name,
            },
        }, { status: 200 });

    } catch (error: unknown) {
        console.error('Architecture summary failed:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
