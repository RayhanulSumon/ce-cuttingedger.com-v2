<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\AiJob;
use App\Models\Capability;
use App\Models\Order;
use App\Services\Billing\StripeCheckoutService;
use App\Services\Catalog\CatalogCacheService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ClientCapabilityController extends Controller
{
    private const ALLOWED_SERVICES = [
        'background-removal' => [
            'title' => 'Background Removal',
            'subtitle' => 'Upload any garment, product, or model image to remove its background cleanly in seconds.',
        ],
        'ai-fashion-models' => [
            'title' => 'AI fashion models',
            'subtitle' => 'Configure a bespoke AI AI fashion model for your brand or browse ready-to-shoot studio models.',
        ],
        'virtual-try-on' => [
            'title' => 'Virtual Try-On',
            'subtitle' => 'Order studio virtual try-on looks or generate instant AI try-on previews with your garments.',
        ],
    ];

    /**
     * Render one of the 3 Client Portal capability pages directly under /portal/capabilities/{service}.
     */
    public function show(
        Request $request,
        StripeCheckoutService $stripeService,
        string $service
    ): Response {
        abort_unless(array_key_exists($service, self::ALLOWED_SERVICES), 404);

        $capabilityRecord = Capability::active()->where('slug', $service)->first();
        $fallback = self::ALLOWED_SERVICES[$service];

        $capability = [
            'slug' => $service,
            'title' => $capabilityRecord?->title ?? $fallback['title'],
            'subtitle' => $capabilityRecord?->subtitle ?? $fallback['subtitle'],
        ];

        $user = $request->user();

        $props = [
            'capability' => $capability,
            'creditPacks' => $stripeService->packs(),
            'rembgServerEnabled' => filled(config('services.rembg.url')),
        ];

        if ($service === 'ai-fashion-models') {
            $mode = (string) $request->query('mode', 'custom');
            if (! in_array($mode, ['custom', 'preset', 'lifetime'], true)) {
                $mode = 'custom';
            }

            $props['aiFashionModels'] = CatalogCacheService::getAllAiFashionModels();
            $props['attributes'] = CatalogCacheService::getActiveTwinAttributes();
            $props['initialMode'] = $mode;
            $props['initialTwinSlug'] = Str::limit((string) $request->query('twin', ''), 120, '');
            $props['initialReference'] = Str::limit((string) $request->query('ref', ''), 120, '');
        } elseif ($service === 'virtual-try-on') {
            $rawModelImage = trim((string) $request->query('model_image', ''));
            $safeModelImage = (str_starts_with($rawModelImage, '/storage/') || filter_var($rawModelImage, FILTER_VALIDATE_URL))
                ? Str::limit($rawModelImage, 500, '')
                : '';

            $props['tryOnLooks'] = CatalogCacheService::getAllTryOnLooks();
            $props['aiFashionModels'] = CatalogCacheService::getAllAiFashionModels();
            $props['initialLook'] = Str::limit((string) $request->query('look', $request->query('ref', '')), 120, '');
            $props['initialModelImage'] = $safeModelImage;
            $props['myBuiltModels'] = $this->getBuiltAiFashionModels($user->id, (string) $user->email);
            $props['initialJobs'] = AiJob::where('user_id', $user->id)
                ->where('service_type', AiJob::SERVICE_TRY_ON)
                ->latest('id')
                ->limit(50)
                ->get();
        } elseif ($service === 'background-removal') {
            $props['initialJobs'] = AiJob::where('user_id', $user->id)
                ->where('service_type', AiJob::SERVICE_BG_REMOVE)
                ->latest('id')
                ->limit(50)
                ->get();
        }

        return Inertia::render('Client/CapabilityShow', $props);
    }

    /**
     * Collect all completed studio deliverables & AI-generated images owned by the client for Try-On reuse.
     *
     * @return array<int, array<string, string>>
     */
    private function getBuiltAiFashionModels(int $userId, string $email): array
    {
        $orders = Order::where(function ($query) use ($userId, $email): void {
            $query->where('user_id', $userId)
                ->orWhere('client_email', strtolower($email));
        })
            ->whereNotNull('completed_files')
            ->latest('id')
            ->limit(30)
            ->get();

        $assets = [];
        $seen = [];

        foreach ($orders as $order) {
            $category = match (true) {
                str_starts_with((string) $order->order_type, 'ai_fashion_model') => 'ai_fashion_model',
                $order->order_type === 'virtual_try_on_order' => 'try_on',
                default => 'studio',
            };

            foreach ((array) ($order->completed_files ?? []) as $index => $fileUrl) {
                $url = (string) $fileUrl;
                if ($url === '' || isset($seen[$url]) || ! preg_match('/\.(png|jpe?g|webp|gif)(\?.*)?$/i', $url)) {
                    continue;
                }
                $seen[$url] = true;
                $assets[] = [
                    'url' => $url,
                    'order_number' => $order->order_number,
                    'service_name' => $order->service_name,
                    'category' => $category,
                    'label' => "#{$order->order_number} • Output #".($index + 1),
                ];
            }
        }

        $aiJobs = AiJob::where('user_id', $userId)
            ->where('status', AiJob::STATUS_COMPLETED)
            ->whereNotNull('output_urls')
            ->latest('id')
            ->limit(30)
            ->get();

        foreach ($aiJobs as $job) {
            $category = $job->service_type === AiJob::SERVICE_BG_REMOVE ? 'bg_remove' : 'try_on';
            $serviceLabel = $job->service_type === AiJob::SERVICE_BG_REMOVE ? 'BG Removed' : 'AI Try-On';

            foreach ((array) ($job->output_urls ?? []) as $index => $fileUrl) {
                $url = (string) $fileUrl;
                if ($url === '' || isset($seen[$url])) {
                    continue;
                }
                $seen[$url] = true;
                $assets[] = [
                    'url' => $url,
                    'order_number' => "AI-{$job->id}",
                    'service_name' => $serviceLabel,
                    'category' => $category,
                    'label' => "{$serviceLabel} #".($index + 1),
                ];
            }
        }

        return $assets;
    }
}
