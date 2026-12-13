{{--
    Erfolgsmeldung nach einer Aktion. Sie steht in jeder Livewire-Seite und nicht im Layout,
    weil Livewire nach einem Klick nur die Seite neu zeichnet, nicht das Layout.
    forget: Die Meldung erscheint genau einmal.
--}}
@if (session('status'))
    <div class="hinweis" role="status">{{ session('status') }}</div>
    @php(session()->forget('status'))
@endif
