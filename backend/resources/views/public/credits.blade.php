@extends('public.layout')

@section('title', 'Photo credits')

@section('content')
    <h1>Photo credits</h1>

    {{-- One entry per photo: dish, link to the original, photographer, licence. --}}
    <p>The photographers of our dish photos are named here. Photos are cropped to fit.</p>
    <ul>
        <li>Aloo Samosa: <a href="https://wordpress.org/photos/photo/573688d195/">photo</a> by Shitalben Parmar, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
        <li>Chicken Roll: <a href="https://wordpress.org/photos/photo/44568aea33/">photo</a> by Alina Kakshapati, WordPress Photo Directory, <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a></li>
    </ul>

    <p class="muted"><a href="{{ route('privacy') }}">Privacy policy</a></p>
@endsection
