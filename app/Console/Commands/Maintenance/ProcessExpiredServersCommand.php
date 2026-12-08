<?php

namespace Pterodactyl\Console\Commands\Maintenance;

use Illuminate\Console\Command;
use Pterodactyl\Services\Servers\ServerExpirationService;

class ProcessExpiredServersCommand extends Command
{
    protected $signature = 'p:maintenance:process-expired-servers';

    protected $description = 'Suspend servers past their 12-hour grace period and delete unrenewed servers after 15 days.';

    public function __construct(
        private ServerExpirationService $expirationService,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        $summary = $this->expirationService->processExpiredServers();

        $this->info(sprintf(
            'Processed expired servers: %d suspended, %d deleted, %d errors.',
            $summary['suspended'],
            $summary['deleted'],
            $summary['errors']
        ));

        return $summary['errors'] > 0 ? self::FAILURE : self::SUCCESS;
    }
}
