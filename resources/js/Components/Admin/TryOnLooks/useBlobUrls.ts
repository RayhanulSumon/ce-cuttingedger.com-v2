import { useCallback, useEffect, useRef } from 'react';

export function useBlobUrls() {
    const blobUrlsRef = useRef<Set<string>>(new Set());

    const trackBlobUrl = useCallback((url: string): string => {
        blobUrlsRef.current.add(url);
        return url;
    }, []);

    const revokeBlobUrl = useCallback((url?: string | null) => {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
            blobUrlsRef.current.delete(url);
        }
    }, []);

    const revokeAllManagedBlobs = useCallback(() => {
        blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        blobUrlsRef.current.clear();
    }, []);

    useEffect(() => {
        return () => {
            revokeAllManagedBlobs();
        };
    }, [revokeAllManagedBlobs]);

    return { trackBlobUrl, revokeBlobUrl, revokeAllManagedBlobs };
}
