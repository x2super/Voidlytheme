<?php

namespace Pterodactyl\Services\Servers;

use Carbon\Carbon;
use Carbon\CarbonInterface;
use Pterodactyl\Models\Server;
use Illuminate\Support\Facades\Log;

class ServerExpirationService
{
    public function __construct(
        private SuspensionService $suspensionService,
        private ServerDeletionService $deletionService,
    ) {
    }

    public function setExpiration(Server $server, ?CarbonInterface $expiresAt): Server
    {
        $wasAutoSuspended = !is_null($server->auto_suspended_at);
        $shouldUnsuspend = $wasAutoSuspended && (is_null($expiresAt) || $expiresAt->isFuture());

        $server->forceFill([
            'expires_at' => $expiresAt,
            'auto_suspended_at' => $shouldUnsuspend ? null : $server->auto_suspended_at,
        ])->saveOrFail();

        if ($shouldUnsuspend && $server->isSuspended()) {
            $this->suspensionService->toggle($server, SuspensionService::ACTION_UNSUSPEND);
        }

        return $server->refresh();
    }

    public function renew(Server $server, int $days): Server
    {
        $days = max(1, $days);
        $base = ($server->expires_at && $server->expires_at->isFuture())
            ? $server->expires_at->copy()
            : Carbon::now();

        return $this->setExpiration($server, $base->addDays($days));
    }

    public function processExpiredServers(): array
    {
        $now = Carbon::now();
        $suspendCutoff = $now->copy()->subHours(Server::EXPIRATION_GRACE_HOURS);
        $suspendedCount = 0;
        $deletedCount = 0;
        $errorCount = 0;

        $toSuspend = Server::query()
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', $suspendCutoff)
            ->whereNull('status')
            ->get();

        foreach ($toSuspend as $server) {
            try {
                if (!is_null($server->transfer)) {
                    continue;
                }

                $this->suspensionService->toggle($server, SuspensionService::ACTION_SUSPEND);
                $server->forceFill(['auto_suspended_at' => $now])->saveOrFail();
                $suspendedCount++;
            } catch (\Throwable $e) {
                $errorCount++;
                Log::error('Failed to auto-suspend expired server.', [
                    'server_id' => $server->id,
                    'uuid' => $server->uuid,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        $toCheckDelete = Server::query()
            ->whereNotNull('expires_at')
            ->where('status', Server::STATUS_SUSPENDED)
            ->get();

        foreach ($toCheckDelete as $server) {
            $deleteAt = $server->getDeleteAt();
            if (is_null($deleteAt) || $deleteAt->isFuture()) {
                continue;
            }

            try {
                $this->deletionService->withForce(false)->handle($server);
                $deletedCount++;
            } catch (\Throwable $e) {
                $errorCount++;
                Log::error('Failed to auto-delete expired server.', [
                    'server_id' => $server->id,
                    'uuid' => $server->uuid,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        return [
            'suspended' => $suspendedCount,
            'deleted' => $deletedCount,
            'errors' => $errorCount,
        ];
    }
}
