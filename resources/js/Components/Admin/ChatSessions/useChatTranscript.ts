import { useEffect, useState } from "react";
import { ChatSessionItem, TranscriptData, TranscriptMessage } from "./types";

interface WindowWithWebkitAudio extends Window {
    webkitAudioContext?: typeof AudioContext;
}

function playAdminChime(): void {
    try {
        const AudioContextClass =
            window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
    } catch {
        // Audio context not allowed or supported
    }
}

function getCsrfToken(): string {
    return (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || "";
}

export function useChatTranscript() {
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [transcript, setTranscript] = useState<TranscriptData | null>(null);
    const [isLoadingTranscript, setIsLoadingTranscript] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [isSendingReply, setIsSendingReply] = useState(false);
    const [isTogglingTakeover, setIsTogglingTakeover] = useState(false);

    useEffect(() => {
        if (!activeSessionId) return;

        const interval = setInterval(async () => {
            try {
                const highestId =
                    transcript?.messages?.reduce((max, m) => (m.id > max ? m.id : max), 0) || 0;
                const res = await fetch(
                    `/admin/chat-sessions/${activeSessionId}/poll?after_id=${highestId}`,
                    { headers: { Accept: "application/json" } }
                );
                const data = (await res.json()) as {
                    session?: TranscriptData["session"];
                    messages?: TranscriptMessage[];
                };

                if (data.session) {
                    setTranscript((prev) =>
                        prev ? { ...prev, session: { ...prev.session, ...data.session } } : prev
                    );
                }

                if (data.messages && data.messages.length > 0) {
                    playAdminChime();
                    const incoming = data.messages;
                    setTranscript((prev) => {
                        if (!prev) return prev;
                        const existingIds = new Set(prev.messages.map((m) => m.id));
                        const newOnes = incoming.filter((m) => !existingIds.has(m.id));
                        return newOnes.length === 0
                            ? prev
                            : { ...prev, messages: [...prev.messages, ...newOnes] };
                    });
                }
            } catch {
                // Background poll silent fallback
            }
        }, 2500);

        return () => clearInterval(interval);
    }, [activeSessionId, transcript]);

    const openTranscript = async (session: ChatSessionItem) => {
        setActiveSessionId(session.id);
        setIsLoadingTranscript(true);
        setReplyText("");
        try {
            const res = await fetch(route("admin.chat-sessions.show", session.id), {
                headers: { Accept: "application/json" },
            });
            setTranscript((await res.json()) as TranscriptData);
        } catch (err) {
            console.error("Error loading transcript:", err);
        } finally {
            setIsLoadingTranscript(false);
        }
    };

    const closeTranscript = () => {
        setActiveSessionId(null);
        setTranscript(null);
        setReplyText("");
    };

    const toggleOperatorMode = async (endpoint: "takeover" | "release") => {
        if (!activeSessionId || isTogglingTakeover) return;
        setIsTogglingTakeover(true);
        try {
            const res = await fetch(`/admin/chat-sessions/${activeSessionId}/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": getCsrfToken(),
                    Accept: "application/json",
                },
            });
            const data = (await res.json()) as {
                session?: TranscriptData["session"];
                announcement?: TranscriptMessage;
            };
            if (data.session) {
                setTranscript((prev) =>
                    prev
                        ? {
                              ...prev,
                              session: { ...prev.session, ...data.session },
                              messages: data.announcement
                                  ? [...prev.messages, data.announcement]
                                  : prev.messages,
                          }
                        : prev
                );
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsTogglingTakeover(false);
        }
    };

    const handleSendReply = async () => {
        if (!activeSessionId || !replyText.trim() || isSendingReply) return;
        setIsSendingReply(true);
        try {
            const res = await fetch(`/admin/chat-sessions/${activeSessionId}/reply`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRF-TOKEN": getCsrfToken(),
                    Accept: "application/json",
                },
                body: JSON.stringify({ content: replyText.trim() }),
            });
            const data = (await res.json()) as { message?: TranscriptMessage };
            if (data.message) {
                const sentMessage = data.message;
                setTranscript((prev) =>
                    prev
                        ? {
                              ...prev,
                              session: { ...prev.session, mode: "operator" },
                              messages: [...prev.messages, sentMessage],
                          }
                        : prev
                );
                setReplyText("");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSendingReply(false);
        }
    };

    return {
        activeSessionId,
        transcript,
        isLoadingTranscript,
        replyText,
        setReplyText,
        isSendingReply,
        isTogglingTakeover,
        openTranscript,
        closeTranscript,
        handleTakeover: () => toggleOperatorMode("takeover"),
        handleRelease: () => toggleOperatorMode("release"),
        handleSendReply,
    };
}
