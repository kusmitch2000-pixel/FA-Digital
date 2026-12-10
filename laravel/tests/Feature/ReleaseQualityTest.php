<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\MessageBag;
use Illuminate\Support\ViewErrorBag;
use Tests\TestCase;

class ReleaseQualityTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_error_is_associated_with_its_field(): void
    {
        $this->from('/login')->post('/login', ['email' => 'qa@example.invalid', 'password' => 'wrong'])
            ->assertRedirect('/login')->assertSessionHasErrors('email');

        $errors = (new ViewErrorBag)->put('default', new MessageBag(['email' => ['Anmeldung abgewiesen.']]));
        $this->view('production.login', ['errors' => $errors])->assertSee('aria-describedby="email-error"', false)
            ->assertSee('aria-invalid="true"', false)->assertSee('id="email-error"', false);
        $this->assertGuest();
    }
}
