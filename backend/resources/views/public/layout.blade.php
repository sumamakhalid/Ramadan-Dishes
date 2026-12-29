<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title') · Ramadan Dishes</title>
    <link rel="icon" type="image/png" href="{{ asset('favicon.png') }}">
    <style>
        body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; background: #FFF8F1; color: #2B2118; line-height: 1.6; }
        main { max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }
        h1 { color: #C85F1C; margin-bottom: 4px; }
        h2 { margin-top: 32px; font-size: 1.15rem; }
        .muted { color: #7A6B5D; font-size: 0.9rem; }
        .card { background: #fff; border: 1px solid #EFE3D6; border-radius: 16px; padding: 20px; margin-top: 20px; }
        label { display: block; font-weight: 600; margin-top: 12px; }
        input { width: 100%; box-sizing: border-box; padding: 10px 12px; margin-top: 4px; border: 1px solid #D9CBBE; border-radius: 10px; font-size: 1rem; }
        button { margin-top: 20px; background: #C0392B; color: #fff; border: 0; border-radius: 999px; padding: 12px 24px; font-size: 1rem; font-weight: 600; cursor: pointer; }
        .error { background: #FDECEA; color: #A32C1F; border-radius: 10px; padding: 10px 12px; margin-top: 16px; }
        .success { background: #E7F5EA; color: #1E6B34; border-radius: 10px; padding: 10px 12px; margin-top: 16px; }
        a { color: #C85F1C; }
    </style>
</head>
<body>
<main>
    @yield('content')
</main>
</body>
</html>
