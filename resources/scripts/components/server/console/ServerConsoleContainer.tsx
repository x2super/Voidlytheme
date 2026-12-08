import React, { memo } from 'react';
import { ServerContext } from '@/state/server';
import Can from '@/components/elements/Can';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import isEqual from 'react-fast-compare';
import Spinner from '@/components/elements/Spinner';
import Features from '@feature/Features';
import Console from '@/components/server/console/Console';
import PowerButtons from '@/components/server/console/PowerButtons';
import ServerDetailsBlock from '@/components/server/console/ServerDetailsBlock';
import { Alert } from '@/components/elements/alert';
import classNames from 'classnames';
import { motion } from 'framer-motion';
import { getServerExpirationInfo } from '@/lib/expiration';

export type PowerAction = 'start' | 'stop' | 'restart' | 'kill';

const StatusInline = ({ status }: { status?: string | null }) => {
    const config =
        status === 'running'
            ? { label: 'Running', dot: 'bg-emerald-500' }
            : status === 'starting'
            ? { label: 'Starting', dot: 'bg-amber-400 animate-pulse' }
            : status === 'stopping'
            ? { label: 'Stopping', dot: 'bg-red-500 animate-pulse' }
            : { label: 'Offline', dot: 'bg-neutral-500' };

    return (
        <span className={'inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400'}>
            <span className={classNames('h-2 w-2 rounded-full', config.dot)} />
            {config.label}
        </span>
    );
};

const ServerConsoleContainer = () => {
    const status = ServerContext.useStoreState((state) => state.status.value);
    const serverData = ServerContext.useStoreState((state) => state.server.data!);
    const isInstalling = ServerContext.useStoreState((state) => state.server.isInstalling);
    const isTransferring = serverData.isTransferring;
    const eggFeatures = ServerContext.useStoreState((state) => state.server.data!.eggFeatures, isEqual);
    const isNodeUnderMaintenance = serverData.isNodeUnderMaintenance;
    const expiration = getServerExpirationInfo({
        expiresAt: serverData.expiresAt,
        autoSuspendedAt: serverData.autoSuspendedAt,
        suspendAt: serverData.suspendAt,
        deleteAt: serverData.deleteAt,
        status: serverData.status,
    });

    return (
        <ServerContentBlock title={'Console'}>
            {(expiration.phase === 'grace' || expiration.phase === 'suspended_pending_delete') && (
                <Alert type={expiration.phase === 'grace' ? 'warning' : 'danger'} className={'mb-4'}>
                    {expiration.detailText}
                </Alert>
            )}
            {(isNodeUnderMaintenance || isInstalling || isTransferring) && (
                <Alert type={'warning'} className={'mb-4'}>
                    {isNodeUnderMaintenance
                        ? 'The node of this server is currently under maintenance and all actions are unavailable.'
                        : isInstalling
                        ? 'This server is currently running its installation process and most actions are unavailable.'
                        : 'This server is currently being transferred to another node and all actions are unavailable.'}
                </Alert>
            )}

            <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={'flex flex-wrap items-center justify-between gap-3 mb-4'}
            >
                <div className={'flex items-center gap-3'}>
                    <h1 className={'font-header text-xl font-semibold tracking-tight text-white'}>Console</h1>
                    <StatusInline status={status} />
                </div>
                <Can action={['control.start', 'control.stop', 'control.restart']} matchAny>
                    <PowerButtons className={'flex items-center gap-2'} />
                </Can>
            </motion.div>

            <div className={'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start'}>
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className={'lg:col-span-8 xl:col-span-9'}
                >
                    <Spinner.Suspense>
                        <Console />
                    </Spinner.Suspense>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.32, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className={'lg:col-span-4 xl:col-span-3'}
                >
                    <ServerDetailsBlock />
                </motion.div>
            </div>

            <Features enabled={eggFeatures} />
        </ServerContentBlock>
    );
};

export default memo(ServerConsoleContainer, isEqual);
