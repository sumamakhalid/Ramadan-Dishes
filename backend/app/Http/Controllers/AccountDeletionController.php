<?php

namespace App\Http\Controllers;

use App\Http\Requests\DeleteAccountRequest;
use App\Models\User;
use App\Services\AccountDeletionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\View\View;

/**
 * Public web pages Google Play requires: a privacy policy and a way to delete
 * an account without the app.
 */
class AccountDeletionController extends Controller
{
    public function privacy(): View
    {
        return view('public.privacy', [
            'updated' => '30 December 2026',
            'contactEmail' => config('ramadandishes.contact_email'),
        ]);
    }

    public function show(): View
    {
        return view('public.account-delete', ['contactEmail' => config('ramadandishes.contact_email')]);
    }

    public function destroy(DeleteAccountRequest $request, AccountDeletionService $accounts): RedirectResponse
    {
        $user = User::where('email', $request->validated('email'))->first();

        if (! $user || ! $user->password || ! Hash::check($request->validated('password'), $user->password)) {
            return back()->withInput($request->only('email'))
                ->withErrors(['email' => 'The email or password is incorrect.']);
        }

        if (! $accounts->canDelete($user)) {
            return back()->withErrors(['email' => __('api.auth.admin_cannot_delete', [], 'en')]);
        }

        $accounts->delete($user);

        return redirect()->route('account.delete')->with('deleted', true);
    }
}
