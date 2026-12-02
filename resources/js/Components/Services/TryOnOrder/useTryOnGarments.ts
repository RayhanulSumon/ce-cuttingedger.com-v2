import { useCallback, useMemo, useState } from 'react';
import {
    DEFAULT_TRY_ON_TILES,
    type GarmentTileItem,
} from '@/Components/Services/TryOnGarmentTileGrid';

function createInitialTiles(): GarmentTileItem[] {
    return DEFAULT_TRY_ON_TILES.map((t) => ({
        key: t.key,
        label: t.label,
        sublabel: '',
        file: null,
        previewUrl: null,
    }));
}

export function useTryOnGarments() {
    const [garmentTiles, setGarmentTiles] = useState<GarmentTileItem[]>(createInitialTiles);

    const handleSetTileFile = useCallback((key: string, file: File | null) => {
        setGarmentTiles((prev) =>
            prev.map((tile) => {
                if (tile.key !== key) return tile;
                return {
                    ...tile,
                    file,
                    previewUrl: file ? URL.createObjectURL(file) : null,
                    existingUrl: null,
                };
            })
        );
    }, []);

    const handleSetTileExistingUrl = useCallback(
        (key: string, url: string, defaultSublabel?: string) => {
            setGarmentTiles((prev) =>
                prev.map((tile) => {
                    if (tile.key !== key) return tile;
                    return {
                        ...tile,
                        file: null,
                        previewUrl: null,
                        existingUrl: url,
                        sublabel: tile.sublabel || defaultSublabel || '',
                    };
                })
            );
        },
        []
    );

    const handleSetTileSublabel = useCallback((key: string, sublabel: string) => {
        setGarmentTiles((prev) =>
            prev.map((tile) => (tile.key === key ? { ...tile, sublabel } : tile))
        );
    }, []);

    const handleAddCustomTile = useCallback((label: string) => {
        const key = `custom_${Date.now()}`;
        setGarmentTiles((prev) => [
            ...prev,
            {
                key,
                label,
                sublabel: '',
                file: null,
                previewUrl: null,
                isCustom: true,
            },
        ]);
    }, []);

    const handleRemoveCustomTile = useCallback((key: string) => {
        setGarmentTiles((prev) => prev.filter((tile) => tile.key !== key));
    }, []);

    const resetGarmentTiles = useCallback(() => {
        setGarmentTiles(createInitialTiles());
    }, []);

    const garmentTop = garmentTiles.find((t) => t.key === 'top')?.file ?? null;
    const garmentBottom = garmentTiles.find((t) => t.key === 'bottom')?.file ?? null;
    const garmentShoes = garmentTiles.find((t) => t.key === 'footwear')?.file ?? null;

    const filledGarmentTiles = useMemo(
        () => garmentTiles.filter((t) => Boolean(t.file || t.existingUrl)),
        [garmentTiles]
    );

    return {
        garmentTiles,
        garmentTop,
        garmentBottom,
        garmentShoes,
        filledGarmentTiles,
        handleSetTileFile,
        handleSetTileExistingUrl,
        handleSetTileSublabel,
        handleAddCustomTile,
        handleRemoveCustomTile,
        resetGarmentTiles,
    };
}
