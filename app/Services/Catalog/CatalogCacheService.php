<?php

namespace App\Services\Catalog;

use App\Models\AiFashionModel;
use App\Models\AiFashionModelAttribute;
use App\Models\TryOnLook;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

class CatalogCacheService
{
    public const KEY_HOME_TWINS = 'catalog.ai_fashion_models.home';

    public const KEY_ALL_TWINS = 'catalog.ai_fashion_models.all';

    public const KEY_TWIN_ATTRIBUTES = 'catalog.ai_fashion_model_attributes.active';

    public const KEY_HOME_TRY_ON = 'catalog.try_on_looks.home';

    public const KEY_ALL_TRY_ON = 'catalog.try_on_looks.all';

    /**
     * Get active AI fashion models featured on the Homepage runway.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getHomeAiFashionModels(): array
    {
        if (! Schema::hasTable('ai_fashion_models')) {
            return [];
        }

        return Cache::rememberForever(self::KEY_HOME_TWINS, function (): array {
            $models = AiFashionModel::query()
                ->where('is_active', true)
                ->where('is_featured_on_home', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($models->isEmpty()) {
                $models = AiFashionModel::query()
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->take(6)
                    ->get();
            }

            return $models
                ->values()
                ->map(fn (AiFashionModel $twin, int $idx) => $twin->toFrontendArray($idx))
                ->all();
        });
    }

    /**
     * Get all active AI fashion models for the /ai-fashion-models catalog and order reference selector.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getAllAiFashionModels(): array
    {
        if (! Schema::hasTable('ai_fashion_models')) {
            return [];
        }

        return Cache::rememberForever(self::KEY_ALL_TWINS, function (): array {
            return AiFashionModel::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->values()
                ->map(fn (AiFashionModel $twin, int $idx) => $twin->toFrontendArray($idx))
                ->all();
        });
    }

    /**
     * Get all active AI fashion model Configurator Attributes ordered by sort_order.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getActiveTwinAttributes(): array
    {
        if (! Schema::hasTable('ai_fashion_model_attributes')) {
            return [];
        }

        return Cache::rememberForever(self::KEY_TWIN_ATTRIBUTES, function (): array {
            return AiFashionModelAttribute::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (AiFashionModelAttribute $attr) => $attr->toFrontendArray())
                ->all();
        });
    }

    /**
     * Get active Virtual Try-On Looks featured on the Homepage ring runway.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getHomeTryOnLooks(): array
    {
        if (! Schema::hasTable('try_on_looks')) {
            return [];
        }

        return Cache::rememberForever(self::KEY_HOME_TRY_ON, function (): array {
            $looks = TryOnLook::query()
                ->where('is_active', true)
                ->where('is_featured_on_home', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            if ($looks->isEmpty()) {
                $looks = TryOnLook::query()
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->take(6)
                    ->get();
            }

            return $looks
                ->values()
                ->map(fn (TryOnLook $look) => $look->toFrontendArray())
                ->all();
        });
    }

    /**
     * Get all active Virtual Try-On Looks for the order selector.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function getAllTryOnLooks(): array
    {
        if (! Schema::hasTable('try_on_looks')) {
            return [];
        }

        return Cache::rememberForever(self::KEY_ALL_TRY_ON, function (): array {
            return TryOnLook::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->values()
                ->map(fn (TryOnLook $look) => $look->toFrontendArray())
                ->all();
        });
    }

    /**
     * Flush all catalog cache keys after an Admin save or delete.
     */
    public static function flushAll(): void
    {
        Cache::forget(self::KEY_HOME_TWINS);
        Cache::forget(self::KEY_ALL_TWINS);
        Cache::forget(self::KEY_TWIN_ATTRIBUTES);
        Cache::forget(self::KEY_HOME_TRY_ON);
        Cache::forget(self::KEY_ALL_TRY_ON);
    }
}
