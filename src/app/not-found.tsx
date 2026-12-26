'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

const NotFoundCanvas = dynamic(
    () => import('@/components/canvas/NotFoundCanvas'),
    { ssr: false }
);

export default function NotFound() {
    return (
        <section className="relative min-h-[calc(100vh-3.5rem)] overflow-hidden bg-surface-0 flex items-center justify-center px-6 py-20">
            <div className="absolute inset-0 noise dot-matrix opacity-35 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-emerald/10 blur-[120px] pointer-events-none" />

            <div className="absolute inset-0 opacity-80" aria-hidden="true">
                <NotFoundCanvas />
            </div>

            <div className="relative z-10 w-full max-w-2xl text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald/30 bg-emerald/10 text-xs font-mono text-emerald mb-6">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" />
                    Route not found
                </div>

                <p className="font-mono text-sm uppercase tracking-[0.35em] text-emerald mb-3">
                    Error 404
                </p>
                <h1 className="text-5xl sm:text-7xl font-bold text-text-0 tracking-tight mb-5">
                    Lost in the codebase.
                </h1>
                <p className="max-w-lg mx-auto text-base sm:text-lg text-text-2 leading-relaxed mb-8">
                    This route does not exist or may have moved. Return to Traceon
                    and continue exploring your codebase.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        href="/home"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald text-surface-0 hover:bg-emerald/90 font-semibold transition-colors"
                    >
                        <Home size={17} />
                        Back to home
                    </Link>
                    <Link
                        href="/repo"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-stroke bg-surface-1/80 backdrop-blur-md text-text-1 hover:bg-surface-2 hover:border-emerald/40 transition-colors"
                    >
                        <ArrowLeft size={17} />
                        Analyze a repository
                    </Link>
                </div>
            </div>
        </section>
    );
}