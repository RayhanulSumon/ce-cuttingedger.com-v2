<?php

namespace Database\Seeders;

use App\Models\AiFashionModel;
use App\Models\AiFashionModelAttribute;
use App\Services\Catalog\CatalogCacheService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AiFashionModelSeeder extends Seeder
{
    /**
     * Seed the initial AI fashion models and their 7 customizable order attributes.
     */
    public function run(): void
    {
        $defaultPoses = AiFashionModel::defaultPoses();

        $spriteSlots = [
            ['sprite_x0' => 12, 'sprite_x1' => 176],
            ['sprite_x0' => 178, 'sprite_x1' => 330],
            ['sprite_x0' => 331, 'sprite_x1' => 470],
            ['sprite_x0' => 476, 'sprite_x1' => 633],
            ['sprite_x0' => 634, 'sprite_x1' => 767],
            ['sprite_x0' => 767, 'sprite_x1' => 956],
        ];

        $twins = [
            // Female (11 models — first 6 featured on Home runway)
            [
                'name' => 'Laura',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-06-20',
                'download_count' => 1284,
                'description' => 'Photoreal AI AI fashion model trained for structured outerwear, feather textures, and fluid satin trousers with 6 pre-lit studio pose rigs.',
            ],
            [
                'name' => 'Pamela',
                'archetype' => 'Female',
                'is_copyright_sold' => true,
                'listed_at' => '2026-03-09',
                'download_count' => 3416,
                'description' => 'Engineered for micro-pleated dresses, metallic waist accents, and soft evening movement across e-commerce and lookbook campaigns.',
            ],
            [
                'name' => 'Moon',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-02',
                'download_count' => 542,
                'description' => 'Calibrated for satin trench silhouettes, structured leather accessories, and crisp architectural shadows in full-frame studio lighting.',
            ],
            [
                'name' => 'Jia',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-01-15',
                'download_count' => 2871,
                'description' => 'Designed for billow-sleeve organza, sheer silk blouses, and tie-waist resort trousers with natural skin-to-fabric subsurface scattering.',
            ],
            [
                'name' => 'Aumo',
                'archetype' => 'Female',
                'is_copyright_sold' => true,
                'listed_at' => '2025-11-28',
                'download_count' => 4903,
                'description' => 'Built for longline powder coats, ivory straight-leg tailoring, and clean Scandinavian studio aesthetics with zero reshoot overhead.',
            ],
            [
                'name' => 'Pauli',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-10-05',
                'download_count' => 187,
                'description' => 'Optimized for voluminous ruffle tops, pleated maxi skirts, and wide-stance hero campaign framing across web, print, and lookbooks.',
            ],
            [
                'name' => 'Mooha',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-07-14',
                'download_count' => 912,
                'description' => 'Versatile studio AI fashion model tuned for contemporary womenswear, draped knitwear, and high-key editorial lookbooks.',
            ],
            [
                'name' => 'Jolly',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-08-03',
                'download_count' => 745,
                'description' => 'Balanced full-body proportion rig calibrated for resortwear, tailored separates, and crisp color-accurate e-commerce PDP shots.',
            ],
            [
                'name' => 'Lily',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-08-19',
                'download_count' => 1104,
                'description' => 'Soft-lit studio model trained for delicate silk, lace overlays, and multi-angle runway lookbook production.',
            ],
            [
                'name' => 'Roza',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-11',
                'download_count' => 628,
                'description' => 'Poised campaign AI fashion model tailored for structured blazers, luxury leather goods, and refined seasonal lookbooks.',
            ],
            [
                'name' => 'Julia',
                'archetype' => 'Female',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-25',
                'download_count' => 830,
                'description' => 'Expressive editorial AI fashion model crafted for evening silhouettes, layered coats, and seamless multi-pose garment fitting.',
            ],
            // Male (12 models)
            [
                'name' => 'John',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-05-18',
                'download_count' => 1420,
                'description' => 'Classic menswear AI fashion model built for structured suiting, wool overcoats, and razor-sharp tailoring presentations.',
            ],
            [
                'name' => 'Paul',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-06-04',
                'download_count' => 1085,
                'description' => 'Editorial menswear model calibrated for relaxed shirting, linen resort sets, and clean studio e-commerce poses.',
            ],
            [
                'name' => 'Nooh',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-06-29',
                'download_count' => 760,
                'description' => 'Contemporary runway AI fashion model tuned for layered outerwear, utility cargo silhouettes, and dynamic stride framing.',
            ],
            [
                'name' => 'David',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-07-08',
                'download_count' => 1590,
                'description' => 'Refined athletic menswear rig designed for performance knitwear, denim jackets, and consistent front-to-back SKU renders.',
            ],
            [
                'name' => 'Joseph',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-07-22',
                'download_count' => 695,
                'description' => 'Minimalist campaign twin tailored for monochrome suiting, cashmere sweaters, and high-contrast luxury lookbooks.',
            ],
            [
                'name' => 'Issac',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-08-10',
                'download_count' => 840,
                'description' => 'Precision studio twin optimized for tailored trousers, leather trench silhouettes, and macro collar detail views.',
            ],
            [
                'name' => 'Luke',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-08-24',
                'download_count' => 512,
                'description' => 'Modern streetwear and outerwear twin engineered for puffer jackets, hoodies, and crisp 3/4 editorial stances.',
            ],
            [
                'name' => 'Elijah',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-05',
                'download_count' => 930,
                'description' => 'Sculptural menswear AI fashion model ready for avant-garde layering, longline coats, and global campaign assets.',
            ],
            [
                'name' => 'Andrew',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-17',
                'download_count' => 418,
                'description' => 'Studio-calibrated twin built for crisp dress shirts, lightweight tailoring, and consistent multi-angle catalog shoots.',
            ],
            [
                'name' => 'Top',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-09-29',
                'download_count' => 604,
                'description' => 'Sharp runway posture AI fashion model tailored for contemporary jackets, structured knits, and hero product drops.',
            ],
            [
                'name' => 'Asher',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-10-08',
                'download_count' => 375,
                'description' => 'Effortless editorial model trained for relaxed tailoring, tonal separates, and natural drape across 6 studio poses.',
            ],
            [
                'name' => 'Sam',
                'archetype' => 'Male',
                'is_copyright_sold' => false,
                'listed_at' => '2026-10-14',
                'download_count' => 289,
                'description' => 'Clean e-commerce menswear twin engineered for everyday essentials, overshirts, and rapid seasonal catalog scaling.',
            ],
            // Upcoming (1 model)
            [
                'name' => 'Upcoming Model',
                'archetype' => 'Upcoming',
                'preset_price' => 'Upcoming',
                'is_copyright_sold' => false,
                'listed_at' => '2026-11-19',
                'download_count' => 0,
                'description' => 'Next-generation AI fashion model currently in final studio lighting calibration and multi-angle pose verification.',
            ],
        ];

        $seededSlugs = [];

        foreach ($twins as $idx => $twin) {
            $slotIndex = $idx % count($spriteSlots);
            $slot = $spriteSlots[$slotIndex];
            $localImage = '/images/ai-fashion-models/model-'.($slotIndex + 1).'.webp';
            $lookNumber = 15 + $idx;
            $slug = Str::slug($twin['name']);
            $seededSlugs[] = $slug;
            $aspect = round(($slot['sprite_x1'] - $slot['sprite_x0']) / 448, 4);

            AiFashionModel::updateOrCreate(
                ['slug' => $slug],
                array_merge($twin, [
                    'slug' => $slug,
                    'look_number' => $lookNumber,
                    'sprite_x0' => $slot['sprite_x0'],
                    'sprite_x1' => $slot['sprite_x1'],
                    'runway_image' => $localImage,
                    'hi_res_image' => $localImage,
                    'preset_price' => $twin['preset_price'] ?? '$149',
                    'custom_order_price' => '$290',
                    'lifetime_price' => '$490',
                    'aspect_ratio' => $aspect,
                    'poses' => $defaultPoses,
                    'is_featured_on_home' => $idx < 6,
                    'is_active' => true,
                    'sort_order' => $idx + 1,
                ])
            );
        }

        AiFashionModel::whereNotIn('slug', $seededSlugs)->delete();
        CatalogCacheService::flushAll();

        // 7 Dynamic Custom AI fashion model Attributes
        $attributes = [
            [
                'name' => 'Height',
                'slug' => 'height',
                'input_type' => 'unit_input',
                'options' => ['ft', 'in'],
                'allow_custom' => false,
                'custom_label' => null,
                'placeholder' => 'Enter height value (e.g. 5\'9" or 69)',
                'is_required' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Body Structure',
                'slug' => 'body_structure',
                'input_type' => 'select',
                'options' => ['Slim', 'Toned', 'Curvy', 'Plus Size'],
                'allow_custom' => true,
                'custom_label' => 'Other',
                'placeholder' => 'Describe custom body structure...',
                'is_required' => true,
                'sort_order' => 2,
            ],
            [
                'name' => 'Skin Tone',
                'slug' => 'skin_tone',
                'input_type' => 'select',
                'options' => ['Fair', 'Blonde', 'Brown', 'White', 'Dark'],
                'allow_custom' => true,
                'custom_label' => 'Custom',
                'placeholder' => 'Describe custom skin tone or undertone...',
                'is_required' => true,
                'sort_order' => 3,
            ],
            [
                'name' => 'Body Measurement',
                'slug' => 'body_measurement',
                'input_type' => 'multi_input',
                'options' => ['Shoulder', 'Chest', 'Hip'],
                'allow_custom' => false,
                'custom_label' => null,
                'placeholder' => 'in / cm',
                'is_required' => false,
                'sort_order' => 4,
            ],
            [
                'name' => 'Forehead',
                'slug' => 'forehead',
                'input_type' => 'select',
                'options' => ['Triangle', 'Round', 'Square', 'Diamond'],
                'allow_custom' => true,
                'custom_label' => 'Custom',
                'placeholder' => 'Describe custom forehead / face shape...',
                'is_required' => false,
                'sort_order' => 5,
            ],
            [
                'name' => 'Eye Shapes',
                'slug' => 'eye_shapes',
                'input_type' => 'select',
                'options' => ['Round', 'Almond', 'Upturned', 'Hooded'],
                'allow_custom' => true,
                'custom_label' => 'Custom',
                'placeholder' => 'Describe custom eye shape or color...',
                'is_required' => false,
                'sort_order' => 6,
            ],
            [
                'name' => 'Lip',
                'slug' => 'lip',
                'input_type' => 'select',
                'options' => ['Wide', 'Thin', 'Round', 'Full'],
                'allow_custom' => true,
                'custom_label' => 'Custom',
                'placeholder' => 'Describe custom lip shape...',
                'is_required' => false,
                'sort_order' => 7,
            ],
        ];

        foreach ($attributes as $attr) {
            AiFashionModelAttribute::updateOrCreate(
                ['slug' => $attr['slug']],
                array_merge($attr, ['is_active' => true])
            );
        }
    }
}
