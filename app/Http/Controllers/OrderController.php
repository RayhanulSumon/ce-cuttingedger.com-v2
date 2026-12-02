<?php

namespace App\Http\Controllers;

use App\Mail\FreeTrialAdminNotificationMail;
use App\Mail\FreeTrialConfirmationMail;
use App\Models\AiFashionModel;
use App\Models\Order;
use App\Models\Setting;
use App\Models\TryOnLook;
use App\Models\User;
use App\Services\Catalog\CatalogCacheService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    /**
     * Display Page 1: AI fashion models Custom Configurator & Preset/Lifetime Order page.
     */
    public function aiFashionModelOrder(Request $request): Response
    {
        $mode = $request->query('mode', 'custom');
        if (! in_array($mode, ['custom', 'preset', 'lifetime'], true)) {
            $mode = 'custom';
        }

        return Inertia::render('AiFashionModels/Order', [
            'aiFashionModels' => CatalogCacheService::getAllAiFashionModels(),
            'attributes' => CatalogCacheService::getActiveTwinAttributes(),
            'initialMode' => $mode,
            'initialTwinSlug' => Str::limit((string) $request->query('twin', ''), 120, ''),
            'initialReference' => Str::limit((string) $request->query('ref', ''), 120, ''),
        ]);
    }

    /**
     * Display Page 2: Virtual Try-On Custom Order page.
     */
    public function tryOnOrder(Request $request): Response
    {
        return Inertia::render('TryOn/Order', [
            'tryOnLooks' => CatalogCacheService::getAllTryOnLooks(),
            'aiFashionModels' => CatalogCacheService::getAllAiFashionModels(),
            'initialLook' => Str::limit((string) $request->query('look', $request->query('ref', '')), 120, ''),
            'initialService' => Str::limit((string) $request->query('service', 'virtual-try-on'), 80, ''),
        ]);
    }

    /**
     * Redirect any legacy /order links to the appropriate dedicated page.
     */
    public function legacyRedirect(Request $request): RedirectResponse
    {
        $service = (string) $request->query('service', '');
        $ref = (string) $request->query('ref', '');

        if ($service === 'ai-fashion-models') {
            return redirect()->route('ai-fashion-models.order', array_filter([
                'ref' => $ref ?: null,
            ]));
        }

        return redirect()->route('try-on.order', array_filter([
            'look' => $ref ?: null,
            'service' => $service ?: null,
        ]));
    }

    /**
     * Store a AI fashion model Order (Custom Configurator, Preset License, or Lifetime Copyright).
     */
    public function storeAiFashionModelOrder(Request $request): RedirectResponse
    {
        if ($request->filled('honeypot') || $request->filled('website_url')) {
            return back()->with('success', 'Your AI fashion model request has been received.');
        }

        $validated = $request->validate([
            'mode' => ['required', 'in:custom,preset,lifetime'],
            'ai_fashion_model_id' => ['nullable', 'integer', 'exists:ai_fashion_models,id'],
            'reference_twin_name' => ['nullable', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'attributes' => ['nullable', 'array'],
            'selected_poses' => ['nullable', 'array'],
            'instructions' => ['nullable', 'string', 'max:5000'],
            'cloud_link' => ['nullable', 'string', 'max:1000'],
            'custom_model_file' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'pose_references' => ['nullable', 'array'],
            'pose_references.*' => ['nullable'],
            'pose_references.*.*' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'attachments.*' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd,zip,pdf'],
            'landing_page_url' => ['nullable', 'string', 'max:1000'],
            'submission_page_url' => ['nullable', 'string', 'max:1000'],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            'utm_campaign' => ['nullable', 'string', 'max:255'],
        ]);

        $mode = $validated['mode'];
        $twin = ! empty($validated['ai_fashion_model_id'])
            ? AiFashionModel::find($validated['ai_fashion_model_id'])
            : null;

        if (($mode === 'preset' || $mode === 'lifetime') && $twin && $twin->is_copyright_sold) {
            return back()->withErrors([
                'ai_fashion_model_id' => 'This AI fashion model copyright has already been sold and is no longer available.',
            ])->withInput();
        }

        $uploadedUrls = [];
        $poseReferenceImages = [];

        if ($request->hasFile('custom_model_file')) {
            $customFile = $request->file('custom_model_file');
            if ($customFile && $customFile->isValid()) {
                $path = $customFile->store('orders/ai-fashion-models', 'public');
                $url = '/storage/'.$path;
                $uploadedUrls[] = $url;
                $poseReferenceImages['Face / Likeness'] = $url;
            }
        }

        $rawPoseRefs = $request->file('pose_references');
        if (is_array($rawPoseRefs) && $rawPoseRefs !== []) {
            foreach ($rawPoseRefs as $poseName => $poseFiles) {
                $files = is_array($poseFiles) ? $poseFiles : [$poseFiles];
                $urlsForPose = [];
                foreach ($files as $file) {
                    if ($file && $file->isValid()) {
                        $path = $file->store('orders/ai-fashion-models', 'public');
                        $url = '/storage/'.$path;
                        $urlsForPose[] = $url;
                        $uploadedUrls[] = $url;
                    }
                }
                if ($urlsForPose !== []) {
                    $poseReferenceImages[(string) $poseName] = count($urlsForPose) === 1
                        ? $urlsForPose[0]
                        : $urlsForPose;
                }
            }
        }

        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                if ($file && $file->isValid()) {
                    $path = $file->store('orders/ai-fashion-models', 'public');
                    $uploadedUrls[] = '/storage/'.$path;
                }
            }
        }

        if ($mode === 'custom' && $uploadedUrls === [] && empty($twin)) {
            return back()->withErrors([
                'custom_model_file' => 'Face & likeness photo is required. Please upload your model\'s photo in Step 01.',
            ])->withInput();
        }

        $orderType = match ($mode) {
            'preset' => 'ai_fashion_model_preset',
            'lifetime' => 'ai_fashion_model_lifetime',
            default => 'ai_fashion_model_custom',
        };

        $serviceName = match ($mode) {
            'preset' => 'AI fashion model Pose Preset'.($twin ? " — {$twin->name}" : ''),
            'lifetime' => 'AI fashion model Lifetime Copyright'.($twin ? " — {$twin->name}" : ''),
            default => 'Custom Brand AI fashion model'.($twin ? " (Ref: {$twin->name})" : ''),
        };

        $rawPrice = match ($mode) {
            'preset' => $twin ? (float) preg_replace('/[^0-9.]/', '', $twin->preset_price) : 149.00,
            'lifetime' => $twin ? (float) preg_replace('/[^0-9.]/', '', $twin->lifetime_price) : 490.00,
            default => 0.00,
        };

        $selectedPoses = array_values(array_filter(
            (array) ($validated['selected_poses'] ?? []),
            fn ($pose): bool => is_string($pose) && trim($pose) !== ''
        ));
        if ($mode === 'custom' && count($selectedPoses) === 0) {
            return back()->withErrors([
                'selected_poses' => 'Please select at least one pose angle before confirming your AI fashion model order.',
            ])->withInput();
        }

        $creditsPerPose = 5;
        $totalShots = 0;
        foreach ($selectedPoses as $poseName) {
            $refs = $poseReferenceImages[$poseName] ?? null;
            $refCount = is_array($refs) ? count($refs) : ($refs ? 1 : 0);
            $totalShots += max(1, $refCount);
        }
        $creditsRequired = $mode === 'custom' ? $totalShots * $creditsPerPose : 0;

        $specifications = [
            'mode' => $mode,
            'reference_twin_id' => $twin?->id,
            'reference_twin_name' => $twin?->name ?? ($validated['reference_twin_name'] ?? 'Build from scratch'),
            'look_number' => $twin?->look_number,
            'selected_poses' => $selectedPoses,
            'total_shots' => $totalShots,
            'credits_per_pose' => $creditsPerPose,
            'estimated_credits' => $creditsRequired,
            'pose_reference_images' => $poseReferenceImages,
            'attributes' => $validated['attributes'] ?? [],
        ];

        $order = DB::transaction(function () use (
            $request,
            $validated,
            $mode,
            $twin,
            $orderType,
            $serviceName,
            $rawPrice,
            $uploadedUrls,
            $specifications,
            $creditsRequired
        ): Order {
            $user = $request->user();
            $paymentStatus = 'unpaid';

            if ($creditsRequired > 0) {
                $lockedUser = User::whereKey($user->id)->lockForUpdate()->firstOrFail();

                $lockedUser->credits_balance -= $creditsRequired;
                $lockedUser->save();

                $specifications['paid_with_credits'] = true;
                $specifications['credits_spent'] = $creditsRequired;
                $specifications['remaining_credits'] = (int) $lockedUser->credits_balance;
                $paymentStatus = 'paid';
            }

            return Order::create([
                'order_type' => $orderType,
                'user_id' => $user?->id,
                'ai_fashion_model_id' => $twin?->id,
                'client_name' => $validated['name'],
                'client_email' => strtolower(trim($validated['email'])),
                'client_phone' => $validated['phone'] ?? $user?->phone,
                'company' => $validated['company'] ?? $user?->company,
                'ip_address' => $request->ip(),
                'service_name' => $serviceName,
                'service_slug' => Str::slug($orderType),
                'complexity' => $mode,
                'quantity' => $mode === 'custom' ? max(1, count($specifications['selected_poses'] ?? [])) : 1,
                'uploaded_count' => count($uploadedUrls),
                'unit_price' => $rawPrice,
                'total_price' => $rawPrice,
                'currency' => 'USD',
                'turnaround' => $mode === 'custom' ? '24h Studio Review' : 'Instant / 24h Delivery',
                'images' => $uploadedUrls,
                'specifications' => $specifications,
                'cloud_link' => $validated['cloud_link'] ?? null,
                'instructions' => $validated['instructions'] ?? null,
                'status' => 'pending',
                'payment_status' => $paymentStatus,
                'source' => 'ai_fashion_model_order',
                'landing_page_url' => $validated['landing_page_url'] ?? null,
                'submission_page_url' => $validated['submission_page_url'] ?? $request->header('referer'),
                'utm_source' => $validated['utm_source'] ?? null,
                'utm_medium' => $validated['utm_medium'] ?? null,
                'utm_campaign' => $validated['utm_campaign'] ?? null,
            ]);
        });

        $this->notifyOrderCreated($order);

        $successMessage = $creditsRequired > 0
            ? "AI fashion model order #{$order->order_number} confirmed ({$creditsRequired} credits deducted)! You will receive an email when your deliverables are ready."
            : "AI fashion model order #{$order->order_number} received! Our studio team will review your specification and follow up with next steps within one business day.";

        return back()->with('success', $successMessage);
    }

    /**
     * Store a Virtual Try-On Order (with Our Model vs Your Model + Top, Bottom, Shoes uploads).
     */
    public function storeTryOnOrder(Request $request): RedirectResponse
    {
        if ($request->filled('honeypot') || $request->filled('website_url')) {
            return back()->with('success', 'Your Virtual Try-On order has been received.');
        }

        $validated = $request->validate([
            'model_source' => ['required', 'in:our_model,custom_model'],
            'try_on_look_id' => ['nullable', 'integer', 'exists:try_on_looks,id'],
            'ai_fashion_model_id' => ['nullable', 'integer', 'exists:ai_fashion_models,id'],
            'selected_look_name' => ['nullable', 'string', 'max:255'],
            'model_file' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'model_image_url' => ['nullable', 'string', 'max:1000'],
            'garment_top' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'garment_bottom' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'garment_shoes' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'garment_urls' => ['nullable', 'array'],
            'garment_urls.*' => ['nullable', 'string', 'max:1000'],
            'garment_sublabels' => ['nullable', 'array'],
            'garment_sublabels.*' => ['nullable', 'string', 'max:120'],
            'extra_garments' => ['nullable', 'array'],
            'extra_garments.*' => ['nullable', 'file', 'max:25600', 'mimes:jpg,jpeg,png,webp,tiff,psd'],
            'extra_garment_urls' => ['nullable', 'array'],
            'extra_garment_urls.*' => ['nullable', 'string', 'max:1000'],
            'extra_garment_meta' => ['nullable', 'array'],
            'variants' => ['nullable', 'integer', 'min:1', 'max:10'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'monthly_volume' => ['nullable', 'string', 'max:255'],
            'cloud_link' => ['nullable', 'string', 'max:1000'],
            'instructions' => ['nullable', 'string', 'max:5000'],
            'landing_page_url' => ['nullable', 'string', 'max:1000'],
            'submission_page_url' => ['nullable', 'string', 'max:1000'],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            'utm_campaign' => ['nullable', 'string', 'max:255'],
        ]);

        $reusedModelImage = trim((string) ($validated['model_image_url'] ?? ''));
        $hasValidReusedModel = $reusedModelImage !== '' && (str_starts_with($reusedModelImage, '/storage/') || (bool) filter_var($reusedModelImage, FILTER_VALIDATE_URL));

        if ($validated['model_source'] === 'custom_model' && ! $request->hasFile('model_file') && ! $hasValidReusedModel) {
            return back()->withErrors([
                'model_file' => 'Please upload your model photo or pick an asset from your gallery.',
            ])->withInput();
        }

        $reusedGarmentUrls = array_filter(
            (array) ($validated['garment_urls'] ?? []),
            fn ($u): bool => is_string($u) && trim($u) !== '' && (str_starts_with(trim($u), '/storage/') || (bool) filter_var(trim($u), FILTER_VALIDATE_URL))
        );
        $reusedExtraUrls = array_filter(
            (array) ($validated['extra_garment_urls'] ?? []),
            fn ($u): bool => is_string($u) && trim($u) !== '' && (str_starts_with(trim($u), '/storage/') || (bool) filter_var(trim($u), FILTER_VALIDATE_URL))
        );

        if (
            ! $request->hasFile('garment_top') &&
            ! $request->hasFile('garment_bottom') &&
            ! $request->hasFile('garment_shoes') &&
            ! $request->hasFile('extra_garments') &&
            empty($reusedGarmentUrls) &&
            empty($reusedExtraUrls) &&
            empty($validated['cloud_link'])
        ) {
            return back()->withErrors([
                'garment_top' => 'Please upload or select at least one garment or reference file, or provide a cloud link.',
            ])->withInput();
        }

        $look = ! empty($validated['try_on_look_id'])
            ? TryOnLook::find($validated['try_on_look_id'])
            : null;
        $twin = ! empty($validated['ai_fashion_model_id'])
            ? AiFashionModel::find($validated['ai_fashion_model_id'])
            : null;

        $labeledFiles = [];
        $allImages = [];

        if ($validated['model_source'] === 'custom_model' && ! $request->hasFile('model_file') && $hasValidReusedModel) {
            $labeledFiles['client_model'] = $reusedModelImage;
            $allImages[] = $reusedModelImage;
        }

        $slots = [
            'client_model' => 'model_file',
            'top' => 'garment_top',
            'bottom' => 'garment_bottom',
            'shoes' => 'garment_shoes',
        ];

        $garmentItems = [];
        $sublabels = (array) ($validated['garment_sublabels'] ?? []);

        foreach ($slots as $slotKey => $inputName) {
            if ($request->hasFile($inputName) && $request->file($inputName)->isValid()) {
                $path = $request->file($inputName)->store("orders/try-on/{$slotKey}", 'public');
                $url = '/storage/'.$path;
                $labeledFiles[$slotKey] = $url;
                $allImages[] = $url;
                if ($slotKey !== 'client_model') {
                    $garmentItems[] = [
                        'slot' => $slotKey,
                        'label' => ucfirst($slotKey === 'shoes' ? 'Footwear' : $slotKey),
                        'sublabel' => trim((string) ($sublabels[$slotKey] ?? '')),
                        'url' => $url,
                    ];
                }
            }
        }

        foreach ($reusedGarmentUrls as $slotKey => $url) {
            if (isset($labeledFiles[$slotKey])) {
                continue;
            }
            $cleanUrl = trim((string) $url);
            $labeledFiles[$slotKey] = $cleanUrl;
            $allImages[] = $cleanUrl;
            $garmentItems[] = [
                'slot' => $slotKey,
                'label' => ucfirst($slotKey === 'shoes' ? 'Footwear' : $slotKey),
                'sublabel' => trim((string) ($sublabels[$slotKey] ?? '')),
                'url' => $cleanUrl,
            ];
        }

        $metaMap = (array) $request->input('extra_garment_meta', []);

        if ($request->hasFile('extra_garments')) {
            foreach ($request->file('extra_garments') as $slotKey => $file) {
                if ($file && $file->isValid()) {
                    $safeSlot = Str::slug((string) $slotKey, '_') ?: 'reference';
                    $path = $file->store("orders/try-on/{$safeSlot}", 'public');
                    $url = '/storage/'.$path;
                    $meta = is_array($metaMap[$slotKey] ?? null) ? $metaMap[$slotKey] : [];
                    $label = trim((string) ($meta['label'] ?? Str::headline($safeSlot)));
                    $sublabel = trim((string) ($meta['sublabel'] ?? ''));

                    $labeledFiles[$label.($sublabel !== '' ? " ({$sublabel})" : '')] = $url;
                    $allImages[] = $url;
                    $garmentItems[] = [
                        'slot' => $safeSlot,
                        'label' => $label,
                        'sublabel' => $sublabel,
                        'url' => $url,
                    ];
                }
            }
        }

        foreach ($reusedExtraUrls as $slotKey => $url) {
            $safeSlot = Str::slug((string) $slotKey, '_') ?: 'reference';
            $cleanUrl = trim((string) $url);
            $meta = is_array($metaMap[$slotKey] ?? null) ? $metaMap[$slotKey] : [];
            $label = trim((string) ($meta['label'] ?? Str::headline($safeSlot)));
            $sublabel = trim((string) ($meta['sublabel'] ?? ''));
            $labeledKey = $label.($sublabel !== '' ? " ({$sublabel})" : '');

            if (! isset($labeledFiles[$labeledKey])) {
                $labeledFiles[$labeledKey] = $cleanUrl;
                $allImages[] = $cleanUrl;
                $garmentItems[] = [
                    'slot' => $safeSlot,
                    'label' => $label,
                    'sublabel' => $sublabel,
                    'url' => $cleanUrl,
                ];
            }
        }

        $modelSummary = $validated['model_source'] === 'our_model'
            ? ($look?->model_name ?? $twin?->name ?? ($validated['selected_look_name'] ?: 'Studio Model'))
            : 'Client Uploaded Model';

        $variants = max(1, min(10, (int) ($validated['variants'] ?? 1)));
        $creditsPerVariant = 5;
        $creditsRequired = $variants * $creditsPerVariant;

        $specifications = [
            'model_source' => $validated['model_source'],
            'try_on_look_id' => $look?->id,
            'ai_fashion_model_id' => $twin?->id,
            'selected_model_name' => $look?->model_name ?? $twin?->name,
            'selected_look_name' => $look?->model_name ?? $twin?->name ?? ($validated['selected_look_name'] ?? null),
            'selected_model_image' => $look?->runway_image ?? $twin?->sprite_url,
            'labeled_files' => $labeledFiles,
            'garment_items' => $garmentItems,
            'variants' => $variants,
            'credits_per_variant' => $creditsPerVariant,
            'estimated_credits' => $creditsRequired,
            'other_description' => $validated['instructions'] ?? null,
        ];

        $order = DB::transaction(function () use (
            $request,
            $validated,
            $look,
            $twin,
            $modelSummary,
            $allImages,
            $specifications,
            $creditsRequired,
            $variants
        ): Order {
            $user = $request->user();
            $lockedUser = User::whereKey($user->id)->lockForUpdate()->firstOrFail();

            $lockedUser->credits_balance -= $creditsRequired;
            $lockedUser->save();

            $specifications['paid_with_credits'] = true;
            $specifications['credits_spent'] = $creditsRequired;
            $specifications['remaining_credits'] = (int) $lockedUser->credits_balance;

            return Order::create([
                'order_type' => 'virtual_try_on_order',
                'user_id' => $lockedUser->id,
                'try_on_look_id' => $look?->id,
                'ai_fashion_model_id' => $twin?->id,
                'client_name' => $validated['name'],
                'client_email' => strtolower(trim($validated['email'])),
                'client_phone' => $validated['phone'] ?? $lockedUser->phone,
                'company' => $validated['company'] ?? $lockedUser->company,
                'monthly_volume' => $validated['monthly_volume'] ?? null,
                'ip_address' => $request->ip(),
                'service_name' => "Virtual Try-On — {$modelSummary}",
                'service_slug' => 'virtual-try-on',
                'complexity' => $validated['model_source'],
                'quantity' => $variants,
                'uploaded_count' => count($allImages),
                'unit_price' => 0.00,
                'total_price' => 0.00,
                'currency' => 'USD',
                'turnaround' => '24h Studio Delivery',
                'images' => $allImages,
                'specifications' => $specifications,
                'cloud_link' => $validated['cloud_link'] ?? null,
                'instructions' => $validated['instructions'] ?? null,
                'status' => 'pending',
                'payment_status' => 'paid',
                'source' => 'virtual_try_on_order',
                'landing_page_url' => $validated['landing_page_url'] ?? null,
                'submission_page_url' => $validated['submission_page_url'] ?? $request->header('referer'),
                'utm_source' => $validated['utm_source'] ?? null,
                'utm_medium' => $validated['utm_medium'] ?? null,
                'utm_campaign' => $validated['utm_campaign'] ?? null,
            ]);
        });

        $this->notifyOrderCreated($order);

        return back()->with('success', "Virtual Try-On order #{$order->order_number} confirmed ({$creditsRequired} credits deducted)! You will receive an email when your deliverables are ready.");

        return back()->with('success', "Virtual Try-On Order #{$order->order_number} received! Our specialists will review your garments and follow up within one business day.");
    }

    /**
     * Spend active studio credits from the client's wallet to launch a production order.
     */
    public function storeCreditUsageOrder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'service_category' => ['required', 'string', 'max:120'],
            'asset_quantity' => ['required', 'integer', 'min:1', 'max:50000'],
            'credits_to_spend' => ['required', 'integer', 'min:1', 'max:100000'],
            'turnaround' => ['required', 'string', 'max:80'],
            'cloud_link' => ['nullable', 'string', 'max:1000'],
            'instructions' => ['required', 'string', 'max:5000'],
        ]);

        $creditsToSpend = (int) $validated['credits_to_spend'];

        $order = DB::transaction(function () use ($request, $validated, $creditsToSpend): Order {
            $user = User::whereKey($request->user()->id)->lockForUpdate()->firstOrFail();

            if ($user->credits_balance < $creditsToSpend) {
                throw ValidationException::withMessages([
                    'credits_to_spend' => 'Insufficient studio credits in your wallet for this order.',
                ]);
            }

            $user->credits_balance -= $creditsToSpend;
            $user->save();

            return Order::create([
                'order_type' => 'credit_usage',
                'user_id' => $user->id,
                'client_name' => $user->name,
                'client_email' => strtolower($user->email),
                'client_phone' => $user->phone,
                'company' => $user->company,
                'ip_address' => $request->ip(),
                'service_name' => "{$validated['service_category']} ({$creditsToSpend} Credits)",
                'service_slug' => Str::slug($validated['service_category']),
                'complexity' => 'credit_redemption',
                'quantity' => (int) $validated['asset_quantity'],
                'uploaded_count' => 0,
                'unit_price' => 0,
                'total_price' => 0,
                'currency' => 'USD',
                'turnaround' => $validated['turnaround'],
                'cloud_link' => $validated['cloud_link'] ?? null,
                'instructions' => $validated['instructions'],
                'specifications' => [
                    'paid_with_credits' => true,
                    'credits_spent' => $creditsToSpend,
                    'remaining_credits' => (int) $user->credits_balance,
                    'service_category' => $validated['service_category'],
                ],
                'status' => 'in_production',
                'payment_status' => 'paid',
                'source' => 'portal_credit_redemption',
            ]);
        });

        $this->notifyOrderCreated($order);

        return redirect()->route('client.portal')->with(
            'success',
            "Order #{$order->order_number} launched using {$creditsToSpend} studio credits!"
        );
    }

    /**
     * Fast cached JSON API for AI fashion models catalog.
     */
    public function apiAiFashionModels(Request $request): JsonResponse
    {
        $payload = $request->boolean('home_only')
            ? CatalogCacheService::getHomeAiFashionModels()
            : CatalogCacheService::getAllAiFashionModels();

        return $this->cachedJsonResponse($request, [
            'data' => $payload,
            'attributes' => CatalogCacheService::getActiveTwinAttributes(),
        ]);
    }

    /**
     * Fast cached JSON API for Virtual Try-On Looks.
     */
    public function apiTryOnLooks(Request $request): JsonResponse
    {
        $payload = $request->boolean('home_only')
            ? CatalogCacheService::getHomeTryOnLooks()
            : CatalogCacheService::getAllTryOnLooks();

        return $this->cachedJsonResponse($request, [
            'data' => $payload,
        ]);
    }

    /**
     * Build an ETag + Cache-Control JSON response for fast client loading.
     *
     * @param  array<string, mixed>  $data
     */
    private function cachedJsonResponse(Request $request, array $data): JsonResponse
    {
        $etag = '"'.md5(json_encode($data) ?: '').'"';

        if ($request->header('If-None-Match') === $etag) {
            return response()->json(null, 304)
                ->header('ETag', $etag)
                ->header('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
        }

        return response()->json($data)
            ->header('ETag', $etag)
            ->header('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    }

    /**
     * Send confirmation and admin notification emails without blocking the request if mail fails.
     */
    private function notifyOrderCreated(Order $order): void
    {
        $adminEmails = Setting::adminNotificationRecipients();
        $calendlyUrl = Setting::where('key', 'calendly_url')->value('value') ?: 'https://calendly.com/cuttingedger/discovery-call';

        try {
            Mail::to($order->client_email)->queue(new FreeTrialConfirmationMail($order, $calendlyUrl));
            if ($adminEmails !== []) {
                Mail::to($adminEmails)->queue(new FreeTrialAdminNotificationMail($order));
            }
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
