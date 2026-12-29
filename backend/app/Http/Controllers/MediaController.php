<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\UnableToReadFile;

/**
 * Serves pictures of the public disk when they are kept in the database.
 */
class MediaController extends Controller
{
    private const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    public function __invoke(Request $request, string $path): Response
    {
        try {
            $contents = Storage::disk('public')->get($path);
        } catch (UnableToReadFile) {
            $contents = null;
        }

        abort_if($contents === null, 404);

        $type = (new \finfo(FILEINFO_MIME_TYPE))->buffer($contents);
        abort_unless(in_array($type, self::IMAGE_TYPES, true), 404);

        $response = response($contents, 200, [
            'Content-Type' => $type,
            'X-Content-Type-Options' => 'nosniff',
        ]);
        $response->setEtag(hash('xxh128', $contents))->setPublic()->setMaxAge(86400);
        $response->isNotModified($request);

        return $response;
    }
}
