import { removeBackground } from '@imgly/background-removal';

export interface BgRemoveWorkerRequest {
    file: File;
    model: 'isnet_quint8' | 'isnet_fp16';
}

export type BgRemoveWorkerMessage =
    | { type: 'progress'; key: string; current: number; total: number }
    | { type: 'done'; blob: Blob }
    | { type: 'error'; message: string };

self.onmessage = async (event: MessageEvent<BgRemoveWorkerRequest>) => {
    const { file, model } = event.data;

    try {
        const hasWebGpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
        const run = (device: 'gpu' | 'cpu') =>
            removeBackground(file, {
                model,
                device,
                proxyToWorker: false,
                rescale: true,
                output: { format: 'image/png', quality: 1 },
                progress: (key: string, current: number, total: number) => {
                    const msg: BgRemoveWorkerMessage = { type: 'progress', key, current, total };
                    self.postMessage(msg);
                },
            });

        let blob: Blob;
        if (hasWebGpu) {
            try {
                blob = await run('gpu');
            } catch {
                blob = await run('cpu');
            }
        } else {
            blob = await run('cpu');
        }

        const doneMsg: BgRemoveWorkerMessage = { type: 'done', blob };
        self.postMessage(doneMsg);
    } catch (err) {
        const errorMsg: BgRemoveWorkerMessage = {
            type: 'error',
            message: err instanceof Error ? err.message : 'Background removal failed.',
        };
        self.postMessage(errorMsg);
    }
};
