<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class ClientToolController extends Controller
{
    /**
     * @var array<string, array{title: string, subtitle: string}>
     */
    private const ALLOWED_TOOLS = [
        'image-resizer' => [
            'title' => 'Image Resizer',
            'subtitle' => 'Resize product and campaign images to exact pixel dimensions or e-commerce presets instantly.',
        ],
        'image-compressor' => [
            'title' => 'Image Compressor',
            'subtitle' => 'Reduce image file sizes for faster web and store loading while preserving visual clarity.',
        ],
        'image-converter' => [
            'title' => 'Image Converter',
            'subtitle' => 'Convert images between PNG, JPEG, and WebP formats directly in your browser.',
        ],
    ];

    /**
     * Render a client portal utility tool workspace.
     */
    public function show(string $tool): Response
    {
        abort_unless(array_key_exists($tool, self::ALLOWED_TOOLS), 404);

        $meta = self::ALLOWED_TOOLS[$tool];

        return Inertia::render('Client/ToolShow', [
            'tool' => [
                'slug' => $tool,
                'title' => $meta['title'],
                'subtitle' => $meta['subtitle'],
            ],
        ]);
    }

    /**
     * Proxy a free background-removal request to the local self-hosted rembg service.
     */
    public function removeBackground(Request $request): HttpResponse|JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'image', 'max:12288'],
            'mode' => ['nullable', 'string', 'in:fast,precision'],
        ]);

        $baseUrl = rtrim((string) config('services.rembg.url', ''), '/');
        if ($baseUrl === '') {
            return response()->json([
                'fallback' => true,
                'message' => 'Local rembg service is not configured.',
            ], 503);
        }

        $file = $request->file('file');
        $mode = $validated['mode'] ?? 'fast';

        try {
            $upstream = Http::timeout(60)
                ->attach(
                    'file',
                    (string) file_get_contents($file->getRealPath()),
                    $file->getClientOriginalName()
                )
                ->post("{$baseUrl}/remove", [
                    'mode' => $mode,
                ]);
        } catch (Throwable) {
            return response()->json([
                'fallback' => true,
                'message' => 'Local rembg service is temporarily unreachable.',
            ], 503);
        }

        if (! $upstream->successful()) {
            return response()->json([
                'message' => 'Background removal failed on the local service.',
            ], $upstream->status() >= 400 ? $upstream->status() : 502);
        }

        return response($upstream->body(), 200, [
            'Content-Type' => 'image/png',
            'Cache-Control' => 'no-store',
        ]);
    }
}
