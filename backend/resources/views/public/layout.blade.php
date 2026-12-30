<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') · Ramadan Dishes</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
    <style>
        :root { color-scheme: light dark; --bg: #FFFFFF; --card: #F6F5F1; --text: #071430; --muted: #646C82; --border: #DDDCD5; --accent: #8A5F12; --button: #071430; --on-button: #F2D394; }
        @media (prefers-color-scheme: dark) {
            :root { --bg: #071430; --card: #10204A; --text: #FAF6EC; --muted: #9FAAC8; --border: #2B3F75; --accent: #E5BD6C; --button: #E5BD6C; --on-button: #071430; }
        }
        body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.6; }
        main { max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }
        h1 { color: var(--accent); margin-bottom: 4px; }
        h2 { margin-top: 32px; font-size: 1.15rem; }
        .muted { color: var(--muted); font-size: 0.9rem; }
        .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 20px; margin-top: 20px; }
        label { display: block; font-weight: 600; margin-top: 12px; }
        input { width: 100%; box-sizing: border-box; padding: 10px 12px; margin-top: 4px; border: 1px solid var(--border); border-radius: 10px; font-size: 1rem; background: var(--bg); color: var(--text); }
        button { margin-top: 20px; background: var(--button); color: var(--on-button); border: 0; border-radius: 999px; padding: 12px 24px; font-size: 1rem; font-weight: 600; cursor: pointer; }
        .error { background: #FDECEA; color: #A32C1F; border-radius: 10px; padding: 10px 12px; margin-top: 16px; }
        .success { background: #E7F5EA; color: #1E6B34; border-radius: 10px; padding: 10px 12px; margin-top: 16px; }
        a { color: var(--accent); }
    </style>
</head>
<body>
<main>
    @yield('content')
</main>
</body>
</html>
