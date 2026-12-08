<?php

namespace Pterodactyl\Http\Controllers\Admin\Servers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Pterodactyl\Models\Server;
use Illuminate\Http\RedirectResponse;
use Prologue\Alerts\AlertsMessageBag;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Services\Servers\ServerExpirationService;

class ServerExpirationController extends Controller
{
    public function __construct(
        private AlertsMessageBag $alert,
        private ServerExpirationService $expirationService,
    ) {
    }

    /**
     * Update a server's expiration date, clear it, or renew by a number of days.
     *
     * @throws \Throwable
     */
    public function update(Request $request, Server $server): RedirectResponse
    {
        $validated = $request->validate([
            'action' => 'nullable|in:set,clear,renew',
            'expires_at' => 'nullable|date',
            'renew_days' => 'nullable|integer|min:1|max:3650',
        ]);

        $action = $validated['action'] ?? 'set';

        if ($action === 'clear') {
            $this->expirationService->setExpiration($server, null);
            $this->alert->success('Server expiration has been cleared (no automatic suspension or deletion).')->flash();
        } elseif ($action === 'renew') {
            $days = (int) ($validated['renew_days'] ?? 30);
            $updated = $this->expirationService->renew($server, $days);
            $this->alert->success(sprintf(
                'Server renewed for %d days. New expiration: %s.',
                $days,
                $updated->expires_at?->toDayDateTimeString() ?? 'N/A'
            ))->flash();
        } else {
            $expiresAt = !empty($validated['expires_at'])
                ? Carbon::parse($validated['expires_at'])
                : null;
            $this->expirationService->setExpiration($server, $expiresAt);
            $this->alert->success(
                $expiresAt
                    ? sprintf('Server expiration updated to %s.', $expiresAt->toDayDateTimeString())
                    : 'Server expiration has been cleared.'
            )->flash();
        }

        return redirect()->route('admin.servers.view.details', $server->id);
    }
}
