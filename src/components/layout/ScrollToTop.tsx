'use client';

import { useState, useEffect } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
    const [isVisible, setIsVisible] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(false);

    const toggleVisibility = () => {
        setIsVisible(window.scrollY > 300);
        setIsAtBottom(
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 100
        );
    };

    const buttonClassName =
        "p-2.5 rounded-full bg-transparent border border-white text-white hover:border-[#10b981] backdrop-blur-md shadow-2xl transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-1 focus:ring-[#10b981]/50 cursor-pointer";

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const scrollToBottom = () => {
        window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth"
        });
    };

    useEffect(() => {
        const frameId = window.requestAnimationFrame(toggleVisibility);
        window.addEventListener("scroll", toggleVisibility);
        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener("scroll", toggleVisibility);
        };
    }, []);

    return (
        <div className="fixed bottom-6 right-6 sm:right-8 z-50 flex flex-col gap-3">
            {isVisible && (
                <button
                    onClick={scrollToTop}
                    className={buttonClassName}
                    aria-label="Scroll to top"
                >
                    <ArrowUp size={18} />
                </button>
            )}
            {!isAtBottom && (
                <button
                    onClick={scrollToBottom}
                    className={buttonClassName}
                    aria-label="Scroll to bottom"
                >
                    <ArrowDown size={18} />
                </button>
            )}
        </div>
    );
}
