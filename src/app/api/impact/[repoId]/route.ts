import { NextResponse } from 'next/server';
import AnalysisResult from '@/lib/db/models/AnalysisResult';
import { analyzeImpact, generateFullImpactReport } from '@/lib/analyzer/graph/impact';
import { getCriticalModuleIds } from '@/lib/analyzer/graph/importance';
import { authorizeRepoAccess } from '@/lib/auth/repo-access';

export async function GET(
    req: Request,
    { params }: { params: Promise<{ repoId: string }> }
) {
    try {
        const resolvedParams = await params;
        const { searchParams } = new URL(req.url);
        const nodeId = searchParams.get('nodeId'); // optional: analyze specific node

        const auth = await authorizeRepoAccess(resolvedParams.repoId, req);
        if (!auth.ok) {
            return auth.response;
        }

        const analysis = await AnalysisResult.findOne({ repositoryId: resolvedParams.repoId }).lean();
        if (!analysis) {
            return NextResponse.json({ message: 'Analysis data not found' }, { status: 404 });
        }

        // Legacy or partial analysis documents may not have nodes/edges stored.
        const nodes = analysis.nodes ?? [];
        const edges = analysis.edges ?? [];
        const criticalModules = getCriticalModuleIds(nodes, edges);

        if (nodeId) {
            // Single node impact analysis
            const result = analyzeImpact(nodeId, nodes, edges, criticalModules);
            if (!result) {
                return NextResponse.json({ message: 'Node not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: result }, { status: 200 });
        }

        // Full impact report for all nodes
        const report = generateFullImpactReport(nodes, edges, criticalModules);

        return NextResponse.json({
            success: true,
            data: {
                report,
                summary: {
                    totalAnalyzed: report.length,
                    critical: report.filter((r) => r.riskLevel === 'critical').length,
                    moderate: report.filter((r) => r.riskLevel === 'moderate').length,
                    low: report.filter((r) => r.riskLevel === 'low').length,
                },
            },
        }, { status: 200 });

    } catch (error: unknown) {
        console.error('Impact analysis failed:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
