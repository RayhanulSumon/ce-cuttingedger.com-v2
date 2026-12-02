<?php

namespace App\Services\Media;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Domain-specific presets for AI fashion models and Virtual Try-On media,
 * powered by the centralized ImageUploadService (Intervention Image -> WebP).
 */
class ImageOptimizationService
{
    public function __construct(public ImageUploadService $imageUploadService) {}

    /**
     * Store a AI fashion model main full-body image as optimized 640w + 1080w alpha-preserving WebP files.
     *
     * @return array{runway_image: string, hi_res_image: string, aspect_ratio: float}
     */
    public function storeTwinModelImage(UploadedFile $file, ?string $oldRunway = null, ?string $oldHiRes = null): array
    {
        $baseName = 'twin-'.Str::random(12);
        $runwayRel = ImageUploadService::PATH_AI_FASHION_MODELS."/{$baseName}-640.webp";
        $hiResRel = ImageUploadService::PATH_AI_FASHION_MODELS."/{$baseName}-1080.webp";

        $runway = $this->imageUploadService->storeResizedWebp($file, $runwayRel, 640, 80, 1200);
        $hiRes = $this->imageUploadService->storeResizedWebp($file, $hiResRel, 1080, 82, 1920);

        if (! $runway || ! $hiRes) {
            $url = $this->imageUploadService->uploadAsWebp(
                $file,
                ImageUploadService::PATH_AI_FASHION_MODELS,
                1080,
                82,
                null,
                null,
                1920,
            );
            $this->imageUploadService->deleteMany([$oldRunway, $oldHiRes]);

            return [
                'runway_image' => $url,
                'hi_res_image' => $url,
                'aspect_ratio' => 0.36,
            ];
        }

        $this->imageUploadService->deleteMany([$oldRunway, $oldHiRes]);

        $aspectRatio = $runway['height'] > 0
            ? round($runway['width'] / $runway['height'], 4)
            : 0.36;

        return [
            'runway_image' => $runway['url'],
            'hi_res_image' => $hiRes['url'],
            'aspect_ratio' => max(0.2, min(1.2, $aspectRatio)),
        ];
    }

    /**
     * Store a AI fashion model individual pose image as an optimized 900w WebP file.
     */
    public function storeTwinPoseImage(UploadedFile $file, ?string $oldUrl = null): string
    {
        return $this->imageUploadService->uploadAsWebp(
            $file,
            ImageUploadService::PATH_AI_FASHION_MODEL_POSES,
            900,
            82,
            $oldUrl,
            'pose',
            1600,
        );
    }

    /**
     * Store a Virtual Try-On model image as both 640w runway WebP and 1080w hi-res WebP.
     *
     * @return array{runway_image: string, hi_res_image: string}
     */
    public function storeTryOnModelImage(UploadedFile $file, ?string $oldRunway = null, ?string $oldHiRes = null): array
    {
        $baseName = 'look-'.Str::random(12);
        $runwayRel = ImageUploadService::PATH_TRY_ON."/{$baseName}-640.webp";
        $hiResRel = ImageUploadService::PATH_TRY_ON."/{$baseName}-1080.webp";

        $runway = $this->imageUploadService->storeResizedWebp($file, $runwayRel, 640, 80, 1138);
        $hiRes = $this->imageUploadService->storeResizedWebp($file, $hiResRel, 1080, 82, 1920);

        if (! $runway || ! $hiRes) {
            $url = $this->imageUploadService->uploadAsWebp(
                $file,
                ImageUploadService::PATH_TRY_ON,
                1080,
                82,
                null,
                null,
                1920,
            );
            $this->imageUploadService->deleteMany([$oldRunway, $oldHiRes]);

            return [
                'runway_image' => $url,
                'hi_res_image' => $url,
            ];
        }

        $this->imageUploadService->deleteMany([$oldRunway, $oldHiRes]);

        return [
            'runway_image' => $runway['url'],
            'hi_res_image' => $hiRes['url'],
        ];
    }

    /**
     * Store a Virtual Try-On garment piece cutout as an optimized 600w WebP file.
     */
    public function storeTryOnPieceImage(UploadedFile $file, ?string $oldUrl = null): string
    {
        return $this->imageUploadService->uploadAsWebp(
            $file,
            ImageUploadService::PATH_TRY_ON_PIECES,
            600,
            82,
            $oldUrl,
            'piece',
            800,
        );
    }
}
