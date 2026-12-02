import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from '@/Components/ui/sonner';
import { getCsrfToken } from '../aiStudioApi';
import type { BgRemoveWorkerMessage, BgRemoveWorkerRequest } from '../Tools/bgRemoveWorker';
import { loadImageFile } from '../Tools/imageUtils';
import { BatchItem, ModelPrecision } from './types';

interface UseBgRemoveEngineOptions {
    rembgServerEnabled: boolean;
    model: ModelPrecision;
}

/** Manages single & batch background-removal queue with auto-run, server rembg, and Web Worker fallback. */
export function useBgRemoveEngine({ rembgServerEnabled, model }: UseBgRemoveEngineOptions) {
    const [items, setItems] = useState<BatchItem[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [progressText, setProgressText] = useState<string>('');
    const [progressPercent, setProgressPercent] = useState<number>(0);

    const processingRef = useRef<boolean>(false);
    const workerRef = useRef<Worker | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            abortRef.current?.abort();
            workerRef.current?.terminate();
        };
    }, []);

    const runInBrowserWorker = useCallback(
        (file: File, targetModel: ModelPrecision): Promise<Blob> =>
            new Promise((resolve, reject) => {
                workerRef.current?.terminate();
                const worker = new Worker(new URL('../Tools/bgRemoveWorker.ts', import.meta.url), {
                    type: 'module',
                });
                workerRef.current = worker;

                worker.onmessage = (event: MessageEvent<BgRemoveWorkerMessage>) => {
                    const msg = event.data;
                    if (msg.type === 'progress') {
                        if (msg.total > 0) {
                            const pct = Math.min(99, Math.round((msg.current / msg.total) * 100));
                            setProgressPercent(pct);
                            setProgressText(
                                msg.key.startsWith('fetch:')
                                    ? `Downloading model (cached once)... ${pct}%`
                                    : `Removing background locally... ${pct}%`
                            );
                        }
                        return;
                    }
                    worker.terminate();
                    if (workerRef.current === worker) workerRef.current = null;
                    if (msg.type === 'done') resolve(msg.blob);
                    else reject(new Error(msg.message || 'Background removal failed.'));
                };

                worker.onerror = () => {
                    worker.terminate();
                    if (workerRef.current === worker) workerRef.current = null;
                    reject(new Error('Background worker failed.'));
                };

                const payload: BgRemoveWorkerRequest = { file, model: targetModel };
                worker.postMessage(payload);
            }),
        []
    );

    const processSingleFile = useCallback(
        async (file: File, targetModel: ModelPrecision): Promise<Blob> => {
            if (!rembgServerEnabled) {
                setProgressPercent(10);
                setProgressText('Starting local browser worker...');
                return runInBrowserWorker(file, targetModel);
            }

            abortRef.current?.abort();
            const controller = new AbortController();
            abortRef.current = controller;
            setProgressPercent(45);
            setProgressText('Removing background on studio server...');

            const formData = new FormData();
            formData.append('file', file);
            formData.append('mode', targetModel === 'isnet_fp16' ? 'precision' : 'fast');

            const res = await fetch('/portal/tools/bg-remove', {
                method: 'POST',
                headers: {
                    Accept: 'image/png, application/json',
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: formData,
                signal: controller.signal,
            });

            if (res.status === 503) {
                return runInBrowserWorker(file, targetModel);
            }
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || 'Background removal failed.');
            }
            return res.blob();
        },
        [rembgServerEnabled, runInBrowserWorker]
    );

    // Auto-process next queued item sequentially
    useEffect(() => {
        if (processingRef.current) return;
        const nextItem = items.find((item) => item.status === 'queued');
        if (!nextItem) return;

        processingRef.current = true;
        setItems((prev) =>
            prev.map((it) => (it.id === nextItem.id ? { ...it, status: 'processing', error: undefined } : it))
        );

        processSingleFile(nextItem.file, model)
            .then((blob) => {
                setItems((prev) =>
                    prev.map((it) => (it.id === nextItem.id ? { ...it, status: 'done', resultBlob: blob } : it))
                );
            })
            .catch((err) => {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    setItems((prev) =>
                        prev.map((it) => (it.id === nextItem.id ? { ...it, status: 'error', error: 'Cancelled' } : it))
                    );
                    return;
                }
                const message = err instanceof Error ? err.message : 'Failed';
                toast.error(`${nextItem.name}: ${message}`);
                setItems((prev) =>
                    prev.map((it) => (it.id === nextItem.id ? { ...it, status: 'error', error: message } : it))
                );
            })
            .finally(() => {
                processingRef.current = false;
                abortRef.current = null;
                setProgressPercent(0);
                setProgressText('');
            });
    }, [items, model, processSingleFile]);

    const addFiles = useCallback(async (fileList: FileList | File[]) => {
        const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/')).slice(0, 20);
        if (valid.length === 0) return;

        const created: BatchItem[] = [];
        for (const file of valid) {
            try {
                const loaded = await loadImageFile(file);
                URL.revokeObjectURL(loaded.url);
                created.push({
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                    file,
                    name: file.name,
                    width: loaded.width,
                    height: loaded.height,
                    resultBlob: null,
                    status: 'queued',
                });
            } catch {
                toast.error(`Could not read ${file.name}`);
            }
        }

        if (created.length > 0) {
            setItems((prev) => [...prev, ...created]);
            setActiveId((prev) => prev ?? created[0].id);
        }
    }, []);

    const rerunItem = useCallback((id: string) => {
        setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: 'queued', error: undefined } : it)));
    }, []);

    const cancelProcessing = useCallback(() => {
        abortRef.current?.abort();
        workerRef.current?.terminate();
        workerRef.current = null;
        processingRef.current = false;
        setProgressPercent(0);
        setProgressText('');
        setItems((prev) =>
            prev.map((it) =>
                it.status === 'processing' || it.status === 'queued'
                    ? { ...it, status: 'error', error: 'Cancelled' }
                    : it
            )
        );
        toast.info('Processing cancelled.');
    }, []);

    const removeItem = useCallback((id: string) => {
        setItems((prev) => {
            const next = prev.filter((it) => it.id !== id);
            setActiveId((curr) => (curr === id ? (next[0]?.id ?? null) : curr));
            return next;
        });
    }, []);

    const clearAll = useCallback(() => {
        abortRef.current?.abort();
        workerRef.current?.terminate();
        workerRef.current = null;
        processingRef.current = false;
        setItems([]);
        setActiveId(null);
        setProgressPercent(0);
        setProgressText('');
    }, []);

    const activeItem = items.find((it) => it.id === activeId) ?? items[0] ?? null;

    return {
        items,
        activeItem,
        activeId: activeItem?.id ?? null,
        setActiveId,
        progressText,
        progressPercent,
        addFiles,
        rerunItem,
        cancelProcessing,
        removeItem,
        clearAll,
    };
}
