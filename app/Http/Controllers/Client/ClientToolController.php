<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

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
}
