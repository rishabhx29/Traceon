import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseFileContent } from '../src/lib/analyzer/parser.ts';
import { getCriticalModuleIds, rankImportantNodes } from '../src/lib/analyzer/graph/importance.ts';
import { classifySkillsFromManifests } from '../src/lib/profile/manifestClassifier.ts';
import type { IGraphEdge, IGraphNode } from '../src/lib/db/models/AnalysisResult.ts';

describe('parseFileContent', () => {
    it('extracts ES imports, exports, functions, and classes from TypeScript', () => {
        const src = `
            import { a } from './modA';
            export function runTask() { return a(); }
            export class Worker {}
        `;
        const parsed = parseFileContent(src, 'index.ts');
        assert.deepEqual(parsed.imports, ['./modA']);
        assert.ok(parsed.exports.includes('runTask'));
        assert.ok(parsed.exports.includes('Worker'));
        assert.deepEqual(parsed.functions, ['runTask']);
        assert.deepEqual(parsed.classes, ['Worker']);
    });

    it('extracts <script> block imports from Vue SFCs', () => {
        const vue = `
            <template><div>{{ msg }}</div></template>
            <script setup lang="ts">
            import { ref } from 'vue';
            const msg = ref('hi');
            </script>
        `;
        const parsed = parseFileContent(vue, 'App.vue');
        assert.ok(parsed.imports.includes('vue'));
    });
});

describe('rankImportantNodes & getCriticalModuleIds', () => {
    it('prioritizes shared production utilities over test and isolated files', () => {
        const nodes: IGraphNode[] = [
            { id: 'src/app/page.tsx', label: 'page.tsx', type: 'entry', path: 'src/app/page.tsx', imports: [], exports: [], loc: 40, inDegree: 0, outDegree: 1 },
            { id: 'src/lib/core.ts', label: 'core.ts', type: 'utility', path: 'src/lib/core.ts', imports: [], exports: [], loc: 120, inDegree: 4, outDegree: 0 },
            { id: 'src/lib/core.test.ts', label: 'core.test.ts', type: 'utility', path: 'src/lib/core.test.ts', imports: [], exports: [], loc: 90, inDegree: 12, outDegree: 1 },
            { id: 'src/lib/orphan.ts', label: 'orphan.ts', type: 'utility', path: 'src/lib/orphan.ts', imports: [], exports: [], loc: 15, inDegree: 0, outDegree: 0 },
        ];
        const edges: IGraphEdge[] = [
            { source: 'src/app/page.tsx', target: 'src/lib/core.ts', relationship: 'imports', weight: 1 },
            { source: 'src/lib/core.test.ts', target: 'src/lib/core.ts', relationship: 'imports', weight: 1 },
        ];

        const ranked = rankImportantNodes(nodes, edges);
        assert.ok(ranked.length === 4);
        const critical = getCriticalModuleIds(nodes, edges);
        assert.ok(critical.includes('src/lib/core.ts'));
        assert.ok(!critical.includes('src/lib/core.test.ts'));
        assert.ok(!critical.includes('src/lib/orphan.ts'));
    });
});

describe('classifySkillsFromManifests', () => {
    it('maps multi-ecosystem manifests into canonical domains', () => {
        const domains = classifySkillsFromManifests([
            {
                filename: 'package.json',
                content: JSON.stringify({
                    dependencies: { next: '^16.0.0', react: '^19.0.0', mongoose: '^8.0.0' },
                    devDependencies: { vitest: '^3.0.0' },
                }),
            },
            {
                filename: 'requirements.txt',
                content: 'fastapi>=0.110.0\ntorch>=2.2.0\n',
            },
        ]);

        const domainNames = domains.map((d) => d.domain);
        assert.ok(domainNames.includes('Frontend & UI'));
        assert.ok(domainNames.includes('Testing & Quality'));
        assert.ok(domainNames.includes('Databases & Storage'));
        assert.ok(domainNames.includes('Backend & APIs'));
        assert.ok(domainNames.includes('AI & Machine Learning'));
    });
});
