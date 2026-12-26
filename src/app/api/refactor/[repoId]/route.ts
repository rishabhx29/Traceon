import { NextResponse } from 'next/server';
import AnalysisResult from '@/lib/db/models/AnalysisResult';
import { generateRefactoringSuggestions } from '@/lib/analyzer/graph/refactor';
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

        const analysis = await AnalysisResult.findOne({ repositoryId: resolvedParams.repoId }).lean();
        if (!analysis) {
            return NextResponse.json({ message: 'Analysis data not found' }, { status: 404 });
        }

        const { nodes, edges, metrics } = analysis;
        const summary = generateRefactoringSuggestions(nodes, edges, metrics);

        return NextResponse.json({
            success: true,
            data: summary,
        }, { status: 200 });

    } catch (error: unknown) {
        console.error('Refactoring analysis failed:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
