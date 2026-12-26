import Link from 'next/link';
import { ArrowLeft, GitBranch, Terminal } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-[85vh] bg-surface-0 noise dot-matrix flex flex-col items-center justify-center gap-6 px-6 py-24">
            <div className="w-16 h-16 rounded-2xl bg-surface-1 border border-stroke flex items-center justify-center shadow-lg">
                <Terminal className="w-7 h-7 text-emerald" />
            </div>

            <div className="text-center max-w-md space-y-2">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-emerald">
                    Error 404
                </p>
                <h1 className="text-3xl sm:text-4xl font-display font-bold text-text-0 tracking-tight">
                    Route not found
                </h1>
                <p className="text-sm text-text-2 leading-relaxed">
                    The page or analysis target you requested doesn&apos;t exist or has moved. Jump back into Traceon below.
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                    href="/"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-mono rounded-lg bg-emerald text-surface-0 hover:bg-emerald/90 font-semibold transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Home
                </Link>
                <Link
                    href="/repo"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-mono rounded-lg border border-stroke bg-surface-1 hover:bg-surface-2 text-text-1 transition-colors"
                >
                    <GitBranch className="w-4 h-4 text-emerald" />
                    Repo Analyzer
                </Link>
                <Link
                    href="/profile-analytics"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm font-mono rounded-lg border border-stroke bg-surface-1 hover:bg-surface-2 text-text-1 transition-colors"
                >
                    Profile DNA
                </Link>
            </div>
        </div>
    );
}
