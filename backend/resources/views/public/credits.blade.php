@extends('public.layout')

@section('title', 'Photo credits')

@section('content')
    <h1>Photo credits</h1>

    {{-- One entry per photo: dish, link to the original, photographer, licence. --}}
    <p>The photographers of our dish photos are named here.</p>

    <p class="muted"><a href="{{ route('privacy') }}">Privacy policy</a></p>
@endsection
