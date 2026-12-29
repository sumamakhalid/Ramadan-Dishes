@extends('public.layout')

@section('title', 'Privacy policy')

@section('content')
    <h1>Privacy policy</h1>
    <p class="muted">Ramadan Dishes · Last updated {{ $updated }}</p>

    <p>Ramadan Dishes helps you decide what to cook and shows recipes from around the world. This page explains what information the app stores, why, and how you can delete it.</p>

    <h2>Information we store</h2>
    <ul>
        <li><strong>Account details:</strong> your name, email address and password (stored only in encrypted, hashed form) when you create an account.</li>
        <li><strong>Google sign-in:</strong> if you choose "Continue with Google", we receive your name, email address and profile photo from Google. We never see your Google password.</li>
        <li><strong>Profile photo:</strong> only if you add one.</li>
        <li><strong>Your answers:</strong> if you have an account, the countries, styles and foods you like, your diet, your region and your nationality, so they come back when you log in on another phone. You can change them in Profile at any time.</li>
        <li><strong>Your activity in the app:</strong> your favorite dishes, and the dishes recently shown to you by "Surprise me" (so it doesn't repeat them).</li>
        <li><strong>Ask the Chef:</strong> how many questions you asked today. We do not store the questions or answers, except a recipe you choose to save.</li>
        <li><strong>Saved recipes:</strong> recipes you save from Ask the Chef, with their picture. Only you can see them in the app, and you can delete them there.</li>
    </ul>
    <p>You can use the app as a guest without an account; then none of the above is stored on our server. Your answers about food are used as described under "Dishes made for you".</p>

    <h2>Information kept only on your phone</h2>
    <p>Recent searches and a copy of recipes you have viewed (so they open offline), and your personal details (gender, date of birth and phone number) are stored on your device and are removed when you uninstall the app.</p>

    <h2>How we use it</h2>
    <p>Only to run the app: to sign you in, choose and make dishes that suit you, and show your favorites. We do not show ads, do not use tracking tools, and do not sell or share your information with anyone for marketing.</p>

    <h2>Counting how the app is used</h2>
    <p>To see which features help people, our server counts how many times a day the app is opened, a dish is suggested, something is shared and a search is made. Only the daily totals are saved, without your name, account, device or internet address.</p>

    <h2>Service providers</h2>
    <p>The app's server, and the services used to host it and connect to it securely over the internet, process your information only to deliver the app. If you use Google sign-in, Google's own privacy policy also applies.</p>

    <h2>Ask the Chef (AI)</h2>
    <p>If you ask a question, we send it, the last few messages of that chat, and the countries and diet you chose in the app to Groq, Inc., which runs the AI model that writes the answer. We do not send your name, email address or account details. By default Groq does not keep these messages, except for a limited time if needed to fix a fault or investigate misuse. Please don't write personal information in the chat. If you save a recipe, we send its name and main ingredients to Cloudflare, Inc., which runs the AI that draws its picture. Answers can be wrong.</p>

    <h2>Dishes made for you (AI)</h2>
    <p>To make dishes for you, the app sends the countries, styles and foods you like, your diet and your region to our server. We pass them to Groq, Inc., which runs the AI that writes the recipe, and send a description of the dish to Cloudflare, Inc., which runs the AI that draws the picture. If Cloudflare can't draw it, we send the description to Hugging Face, Inc. or Pollinations instead. We do not send any of them your name, email address or account details. Your nationality is not used for this. If you are a guest, we don't save your answers on our server. We count how many dishes were made for you today, by account or, for guests, by a scrambled form of your internet address. The finished dishes are saved and shown to other people too. Recipes and pictures made by AI can be wrong.</p>

    <h2>Security</h2>
    <p>Connections to the app's server use encrypted HTTPS. Passwords are stored hashed, never in readable form.</p>

    <h2>Deleting your account and data</h2>
    <p>You can delete your account at any time in the app (Profile → Delete account) or on the <a href="{{ route('account.delete') }}">account deletion page</a>. This permanently removes your account, profile photo, answers, saved recipes, favorites and history from our server straight away.</p>

    <h2>Children</h2>
    <p>The app is a general cooking app and is not directed at children under 13.</p>

    <h2>Changes</h2>
    <p>If this policy changes, we will update this page and the date at the top.</p>

    @if ($contactEmail)
        <h2>Contact</h2>
        <p>Questions about your privacy? Email <a href="mailto:{{ $contactEmail }}">{{ $contactEmail }}</a>.</p>
    @endif

    <p class="muted"><a href="{{ route('credits') }}">Photo credits</a></p>
@endsection
