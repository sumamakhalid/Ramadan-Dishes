@extends('public.layout')

@section('title', 'Delete your account')

@section('content')
    <h1>Delete your account</h1>
    <p class="muted">Ramadan Dishes</p>

    @if (session('deleted'))
        <p class="success">Your account and all its data have been deleted.</p>
    @else
        <p>Deleting your account permanently removes your name, email address, profile photo, food answers, saved recipes, favorites and history from our server. This cannot be undone.</p>

        <p><strong>Easiest way:</strong> in the app, open <strong>Profile → Delete account</strong>. This works for every account, including Google sign-in.</p>

        <div class="card">
            <strong>Or delete it here</strong>
            <p class="muted">For accounts created with an email and password.</p>

            @if ($errors->any())
                <p class="error">{{ $errors->first() }}</p>
            @endif

            <form method="POST" action="{{ route('account.destroy') }}">
                @csrf
                <label for="email">Email</label>
                <input id="email" name="email" type="email" value="{{ old('email') }}" required autocomplete="email">

                <label for="password">Password</label>
                <input id="password" name="password" type="password" required autocomplete="current-password">

                <button type="submit">Permanently delete my account</button>
            </form>
        </div>

        @if ($contactEmail)
            <p class="muted">Signed up with Google and can't use the app? Email <a href="mailto:{{ $contactEmail }}">{{ $contactEmail }}</a> from that Google address and we'll delete it within 7 days.</p>
        @endif
    @endif

    <p class="muted"><a href="{{ route('privacy') }}">Privacy policy</a></p>
@endsection
