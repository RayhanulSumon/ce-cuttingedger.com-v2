<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PageControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_renders_about_page(): void
    {
        $response = $this->get('/about');

        $response->assertStatus(200);
        $response->assertInertia(
            fn (Assert $page) => $page
                ->component('About')
                ->has('leadership')
        );
    }

    public function test_renders_ai_fashion_models_catalogue_page(): void
    {
        $this->get(route('ai-fashion-models.index'))
            ->assertRedirect('/capabilities/2d/ai-fashion-models')
            ->assertStatus(301);
    }

    public function test_renders_pricing_page(): void
    {
        $response = $this->get('/pricing');

        $response->assertStatus(200);
        $response->assertInertia(
            fn (Assert $page) => $page
                ->component('Pricing')
                ->has('plans', 3)
                ->has('faqs')
        );
    }

    public function test_faq_page_redirects_to_the_homepage_section(): void
    {
        $this->get('/faq')->assertRedirect('/?section=faq')->assertStatus(301);
    }

    public function test_renders_privacy_and_terms_pages(): void
    {
        $this->get('/privacy')->assertStatus(200)->assertInertia(fn (Assert $page) => $page->component('Privacy'));
        $this->get('/terms')->assertStatus(200)->assertInertia(fn (Assert $page) => $page->component('Terms'));
    }

    public function test_renders_robots_txt_as_plain_text(): void
    {
        $response = $this->get('/robots.txt');

        $response->assertStatus(200);
        $response->assertHeader('Content-Type', 'text/plain; charset=UTF-8');
        $this->assertStringContainsString('User-agent: *', $response->getContent());
        $this->assertStringContainsString('Disallow: /', $response->getContent());
    }

    public function test_renders_ai_fashion_model_order_page_prefilled_from_query_string(): void
    {
        $response = $this->get('/ai-fashion-models/order?mode=custom&ref=Look%2016');

        $response->assertStatus(200);
        $response->assertInertia(
            fn (Assert $page) => $page
                ->component('AiFashionModels/Order')
                ->where('initialMode', 'custom')
                ->where('initialReference', 'Look 16')
                ->has('aiFashionModels')
                ->has('attributes')
        );
    }

    public function test_legacy_order_route_redirects_to_dedicated_order_pages(): void
    {
        $this->get('/order?service=ai-fashion-models&ref=Look%2016')
            ->assertRedirect(route('ai-fashion-models.order', ['ref' => 'Look 16']));

        $this->get('/order?service=virtual-try-on&ref=Elena')
            ->assertRedirect(route('try-on.order', ['look' => 'Elena', 'service' => 'virtual-try-on']));
    }

    public function test_reviews_page_redirects_to_the_homepage_section(): void
    {
        $this->get('/reviews')->assertRedirect('/?section=clients')->assertStatus(301);
    }
}
