<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AiFashionModel;
use App\Models\AiFashionModelAttribute;
use App\Rules\StudioImageDimensions;
use App\Services\Media\ImageOptimizationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminAiFashionModelController extends Controller
{
    /**
     * Display the AI fashion models & Configurator Attributes admin manager.
     */
    public function index(): Response
    {
        $twins = AiFashionModel::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->values()
            ->map(fn (AiFashionModel $twin, int $idx) => $twin->toAdminArray($idx));

        $attributes = AiFashionModelAttribute::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (AiFashionModelAttribute $attr) => $attr->toFrontendArray());

        return Inertia::render('Admin/AiFashionModels/Index', [
            'twins' => $twins,
            'attributes' => $attributes,
            'defaultPoses' => AiFashionModel::defaultPoses(),
        ]);
    }

    /**
     * Store a newly created AI fashion model model.
     */
    public function store(Request $request, ImageOptimizationService $optimizer): RedirectResponse
    {
        $validated = $request->validate(
            $this->twinValidationRules(),
            $this->twinValidationMessages(),
        );

        $imageMeta = [
            'runway_image' => null,
            'hi_res_image' => null,
            'aspect_ratio' => 0.36,
        ];

        if ($request->hasFile('model_image') && $request->file('model_image')->isValid()) {
            $imageMeta = $optimizer->storeTwinModelImage($request->file('model_image'));
        }

        $poses = ! empty($validated['poses']) ? $validated['poses'] : AiFashionModel::defaultPoses();
        if ($request->hasFile('pose_images')) {
            foreach ($request->file('pose_images') as $poseIdx => $poseFile) {
                if ($poseFile && $poseFile->isValid() && isset($poses[$poseIdx])) {
                    $poses[$poseIdx]['imageUrl'] = $optimizer->storeTwinPoseImage($poseFile);
                }
            }
        }

        $slug = Str::slug($validated['name']).'-'.Str::lower(Str::random(4));

        $zipMeta = [
            'source_zip_path' => null,
            'source_zip_name' => null,
            'source_zip_size' => null,
        ];

        if ($request->hasFile('source_zip') && $request->file('source_zip')->isValid()) {
            $zipMeta = $this->storeSourceZip($request->file('source_zip'));
        }

        AiFashionModel::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'look_number' => $validated['look_number'],
            'archetype' => $validated['archetype'],
            'description' => $validated['description'],
            'runway_image' => $imageMeta['runway_image'],
            'hi_res_image' => $imageMeta['hi_res_image'],
            'source_zip_path' => $zipMeta['source_zip_path'],
            'source_zip_name' => $zipMeta['source_zip_name'],
            'source_zip_size' => $zipMeta['source_zip_size'],
            'aspect_ratio' => $imageMeta['aspect_ratio'],
            'preset_price' => $validated['preset_price'],
            'custom_order_price' => $validated['custom_order_price'] ?? '$290',
            'lifetime_price' => $validated['lifetime_price'],
            'is_copyright_sold' => $request->boolean('is_copyright_sold', false),
            'download_count' => (int) ($validated['download_count'] ?? 0),
            'listed_at' => $validated['listed_at'] ?? now()->format('Y-m-d'),
            'poses' => $poses,
            'is_featured_on_home' => $request->boolean('is_featured_on_home', true),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return redirect()->back()->with('success', "AI fashion model [{$validated['name']}] created and cached.");
    }

    /**
     * Update an existing AI fashion model model.
     */
    public function update(Request $request, AiFashionModel $aiFashionModel, ImageOptimizationService $optimizer): RedirectResponse
    {
        $validated = $request->validate(
            $this->twinValidationRules(),
            $this->twinValidationMessages(),
        );

        $updates = [
            'name' => $validated['name'],
            'look_number' => $validated['look_number'],
            'archetype' => $validated['archetype'],
            'description' => $validated['description'],
            'preset_price' => $validated['preset_price'],
            'custom_order_price' => $validated['custom_order_price'] ?? $aiFashionModel->custom_order_price,
            'lifetime_price' => $validated['lifetime_price'],
            'is_copyright_sold' => $request->boolean('is_copyright_sold', false),
            'download_count' => (int) ($validated['download_count'] ?? $aiFashionModel->download_count),
            'listed_at' => $validated['listed_at'] ?? ($aiFashionModel->listed_at ? $aiFashionModel->listed_at->format('Y-m-d') : now()->format('Y-m-d')),
            'is_featured_on_home' => $request->boolean('is_featured_on_home', true),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => (int) ($validated['sort_order'] ?? $aiFashionModel->sort_order),
        ];

        if ($request->hasFile('model_image') && $request->file('model_image')->isValid()) {
            $imageMeta = $optimizer->storeTwinModelImage(
                $request->file('model_image'),
                $aiFashionModel->runway_image,
                $aiFashionModel->hi_res_image,
            );
            $updates['runway_image'] = $imageMeta['runway_image'];
            $updates['hi_res_image'] = $imageMeta['hi_res_image'];
            $updates['aspect_ratio'] = $imageMeta['aspect_ratio'];
        }

        if ($request->hasFile('source_zip') && $request->file('source_zip')->isValid()) {
            $updates = array_merge(
                $updates,
                $this->storeSourceZip($request->file('source_zip'), $aiFashionModel->source_zip_path),
            );
        } elseif ($request->boolean('remove_source_zip') && $aiFashionModel->source_zip_path) {
            Storage::disk('local')->delete($aiFashionModel->source_zip_path);
            $updates['source_zip_path'] = null;
            $updates['source_zip_name'] = null;
            $updates['source_zip_size'] = null;
        }

        $poses = ! empty($validated['poses']) ? $validated['poses'] : ($aiFashionModel->poses ?: AiFashionModel::defaultPoses());
        if ($request->hasFile('pose_images')) {
            foreach ($request->file('pose_images') as $poseIdx => $poseFile) {
                if ($poseFile && $poseFile->isValid() && isset($poses[$poseIdx])) {
                    $oldPoseUrl = $poses[$poseIdx]['imageUrl'] ?? null;
                    $poses[$poseIdx]['imageUrl'] = $optimizer->storeTwinPoseImage($poseFile, $oldPoseUrl);
                }
            }
        }
        $updates['poses'] = $poses;

        $aiFashionModel->update($updates);

        return redirect()->back()->with('success', "AI fashion model [{$aiFashionModel->name}] updated and cache refreshed.");
    }

    /**
     * Download the private raw ZIP package from Admin.
     */
    public function downloadPackage(AiFashionModel $aiFashionModel): StreamedResponse
    {
        if (! $aiFashionModel->source_zip_path || ! Storage::disk('local')->exists($aiFashionModel->source_zip_path)) {
            abort(404, 'No raw ZIP package uploaded for this AI fashion model.');
        }

        $downloadName = $aiFashionModel->source_zip_name ?: Str::slug($aiFashionModel->name).'-raw-pack.zip';

        return Storage::disk('local')->download($aiFashionModel->source_zip_path, $downloadName);
    }

    /**
     * Quick toggle for Sold Out (is_copyright_sold) status.
     */
    public function toggleSoldOut(AiFashionModel $aiFashionModel): RedirectResponse
    {
        $aiFashionModel->update([
            'is_copyright_sold' => ! $aiFashionModel->is_copyright_sold,
        ]);

        return redirect()->back()->with('success', "Sold-out status updated for [{$aiFashionModel->name}].");
    }

    /**
     * Delete a AI fashion model model and its public/private assets.
     */
    public function destroy(AiFashionModel $aiFashionModel, ImageOptimizationService $optimizer): RedirectResponse
    {
        $name = $aiFashionModel->name;
        $poseUrls = array_map(fn ($pose) => $pose['imageUrl'] ?? null, $aiFashionModel->poses ?? []);
        $optimizer->imageUploadService->deleteMany([
            $aiFashionModel->runway_image,
            $aiFashionModel->hi_res_image,
            ...$poseUrls,
        ]);

        if ($aiFashionModel->source_zip_path) {
            Storage::disk('local')->delete($aiFashionModel->source_zip_path);
        }

        $aiFashionModel->delete();

        return redirect()->back()->with('success', "AI fashion model [{$name}] removed.");
    }

    /**
     * Store a new customizer attribute (e.g. Height, Body Structure, Skin Tone, etc.).
     */
    public function storeAttribute(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'input_type' => ['required', 'in:unit_input,select,multi_input'],
            'options' => ['required', 'array', 'min:1'],
            'options.*' => ['required', 'string', 'max:120'],
            'allow_custom' => ['boolean'],
            'custom_label' => ['nullable', 'string', 'max:80'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'is_required' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        $slug = Str::slug($validated['name'], '_');
        if (AiFashionModelAttribute::where('slug', $slug)->exists()) {
            $slug .= '_'.Str::lower(Str::random(3));
        }

        AiFashionModelAttribute::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'input_type' => $validated['input_type'],
            'options' => array_values($validated['options']),
            'allow_custom' => $request->boolean('allow_custom', false),
            'custom_label' => $validated['custom_label'] ?: 'Custom',
            'placeholder' => $validated['placeholder'] ?? null,
            'is_required' => $request->boolean('is_required', false),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return redirect()->back()->with('success', "Attribute [{$validated['name']}] added to AI fashion model Configurator.");
    }

    /**
     * Update an existing customizer attribute.
     */
    public function updateAttribute(Request $request, AiFashionModelAttribute $attribute): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'input_type' => ['required', 'in:unit_input,select,multi_input'],
            'options' => ['required', 'array', 'min:1'],
            'options.*' => ['required', 'string', 'max:120'],
            'allow_custom' => ['boolean'],
            'custom_label' => ['nullable', 'string', 'max:80'],
            'placeholder' => ['nullable', 'string', 'max:255'],
            'is_required' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        $attribute->update([
            'name' => $validated['name'],
            'input_type' => $validated['input_type'],
            'options' => array_values($validated['options']),
            'allow_custom' => $request->boolean('allow_custom', false),
            'custom_label' => $validated['custom_label'] ?: 'Custom',
            'placeholder' => $validated['placeholder'] ?? null,
            'is_required' => $request->boolean('is_required', false),
            'is_active' => $request->boolean('is_active', true),
            'sort_order' => (int) ($validated['sort_order'] ?? $attribute->sort_order),
        ]);

        return redirect()->back()->with('success', "Attribute [{$attribute->name}] updated.");
    }

    /**
     * Delete a customizer attribute.
     */
    public function destroyAttribute(AiFashionModelAttribute $attribute): RedirectResponse
    {
        $name = $attribute->name;
        $attribute->delete();

        return redirect()->back()->with('success', "Attribute [{$name}] deleted.");
    }

    /**
     * Persist an uploaded AI fashion model raw package on the private `local` disk.
     *
     * @return array{source_zip_path: string, source_zip_name: string, source_zip_size: int}
     */
    private function storeSourceZip(UploadedFile $file, ?string $oldPath = null): array
    {
        $filename = 'twin-'.Str::random(12).'.zip';
        $storedPath = Storage::disk('local')->putFileAs('ai-fashion-models/packages', $file, $filename);

        if ($oldPath && $oldPath !== $storedPath) {
            Storage::disk('local')->delete($oldPath);
        }

        return [
            'source_zip_path' => $storedPath,
            'source_zip_name' => $file->getClientOriginalName() ?: $filename,
            'source_zip_size' => (int) ($file->getSize() ?: 0),
        ];
    }

    /**
     * Shared validation rules enforcing transparent PNG/WebP previews and private ZIP archives.
     *
     * @return array<string, mixed>
     */
    private function twinValidationRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'look_number' => ['required', 'integer', 'min:1'],
            'archetype' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'preset_price' => ['required', 'string', 'max:50'],
            'custom_order_price' => ['nullable', 'string', 'max:50'],
            'lifetime_price' => ['required', 'string', 'max:50'],
            'is_copyright_sold' => ['boolean'],
            'download_count' => ['nullable', 'integer', 'min:0'],
            'listed_at' => ['nullable', 'date'],
            'poses' => ['nullable', 'array'],
            'is_featured_on_home' => ['boolean'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer'],
            'model_image' => [
                'nullable',
                'file',
                'max:25600',
                'mimes:png,webp',
                new StudioImageDimensions(
                    minWidth: 450,
                    minHeight: 900,
                    minRatio: 0.30,
                    maxRatio: 0.65,
                    ratioLabel: '9:16 portrait',
                    recommendedSize: '1080×1920',
                ),
            ],
            'pose_images.*' => [
                'nullable',
                'file',
                'max:25600',
                'mimes:png,webp',
                new StudioImageDimensions(
                    minWidth: 450,
                    minHeight: 600,
                    minRatio: 0.40,
                    maxRatio: 0.85,
                    ratioLabel: '3:4 or 9:16',
                    recommendedSize: '900×1200',
                ),
            ],
            'source_zip' => ['nullable', 'file', 'mimes:zip', 'max:512000'],
            'remove_source_zip' => ['boolean'],
        ];
    }

    /**
     * Explicit validation messages for AI fashion model uploads.
     *
     * @return array<string, string>
     */
    private function twinValidationMessages(): array
    {
        return [
            'model_image.mimes' => 'PNG or WebP only (transparent background).',
            'pose_images.*.mimes' => 'PNG or WebP only (transparent background).',
            'source_zip.mimes' => 'Raw package must be a .zip archive.',
        ];
    }
}
