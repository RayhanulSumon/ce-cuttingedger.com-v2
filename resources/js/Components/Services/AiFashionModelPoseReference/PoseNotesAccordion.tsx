import React, { useState } from 'react';
import { ChevronDown, Folder } from 'lucide-react';

interface PoseNotesAccordionProps {
    cloudLink: string;
    onCloudLinkChange: (value: string) => void;
    instructions: string;
    onInstructionsChange: (value: string) => void;
}

export function PoseNotesAccordion({
    cloudLink,
    onCloudLinkChange,
    instructions,
    onInstructionsChange,
}: PoseNotesAccordionProps) {
    const [notesOpen, setNotesOpen] = useState(Boolean(cloudLink || instructions));

    return (
        <div className="mt-2.5 border-t border-ink/10 pt-2">
            <button
                type="button"
                onClick={() => setNotesOpen((open) => !open)}
                aria-expanded={notesOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-2 py-1 text-left text-xs font-bold text-ink transition-colors hover:text-primary"
            >
                <div className="flex items-center gap-1.5">
                    <Folder size={13} className="text-primary" />
                    <span>Have a moodboard or styling notes?</span>
                    <span className="text-2xs font-normal text-subtle">(Optional)</span>
                </div>
                <ChevronDown
                    size={14}
                    className={`text-subtle transition-transform duration-200 ${notesOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {notesOpen && (
                <div className="mt-2.5 space-y-3 rounded-xl border border-ink/10 bg-surface-2/40 p-3">
                    <div>
                        <label
                            htmlFor="twin-cloud-link"
                            className="flex items-center gap-1.5 text-xs font-bold text-ink"
                        >
                            <Folder size={12} className="text-primary" />
                            Cloud moodboard or folder link
                        </label>
                        <input
                            id="twin-cloud-link"
                            type="url"
                            value={cloudLink}
                            onChange={(e) => onCloudLinkChange(e.target.value)}
                            placeholder="Google Drive, Dropbox, or Pinterest moodboard URL..."
                            className="mt-1 h-9 w-full rounded-xl border border-ink/15 bg-surface px-3 text-xs text-ink placeholder:text-subtle/60 transition-all duration-150 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>

                    <div>
                        <label htmlFor="twin-notes" className="block text-xs font-bold text-ink">
                            Styling &amp; lighting instructions
                        </label>
                        <textarea
                            id="twin-notes"
                            rows={2}
                            value={instructions}
                            onChange={(e) => onInstructionsChange(e.target.value)}
                            placeholder="Describe specific brand lighting, background mood, makeup nuances, or garment draping preferences..."
                            className="mt-1 max-h-36 w-full resize-y rounded-xl border border-ink/15 bg-surface px-3 py-2 text-xs leading-relaxed text-ink placeholder:text-subtle/60 transition-all duration-150 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
