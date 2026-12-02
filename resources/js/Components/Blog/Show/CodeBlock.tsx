import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
    code: string;
    language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="my-6 rounded-2xl overflow-hidden border border-ink/15 bg-secondary shadow-md">
            <div className="flex items-center justify-between px-4 py-2.5 bg-black/25 border-b border-white/10 text-xs font-mono text-white/75">
                <div className="flex items-center gap-2">
                    <span className="flex gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-danger/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-warning/80" />
                        <span className="w-2.5 h-2.5 rounded-full bg-success/80" />
                    </span>
                    <span className="ml-2 uppercase text-2xs font-semibold text-primary">
                        {language || 'CODE SNIPPET'}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-white/85 hover:text-white transition-colors cursor-pointer text-2xs"
                    title="Copy snippet"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-success" />
                            <span className="text-success font-bold">Copied!</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>
            <pre className="p-5 font-mono text-xs sm:text-sm text-secondary-foreground overflow-x-auto leading-relaxed">
                <code>{code}</code>
            </pre>
        </div>
    );
}
