import React, { useEffect, useState } from 'react';
import Can from '@/components/elements/Can';
import { ServerContext } from '@/state/server';
import { PowerAction } from '@/components/server/console/ServerConsoleContainer';
import { Dialog } from '@/components/elements/dialog';
import { motion } from 'framer-motion';

interface PowerButtonProps {
    className?: string;
}

const PlayIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-3.5 w-3.5'} fill={'currentColor'}>
        <path d={'M6 4.75a1.25 1.25 0 0 1 1.9-.1l11.25 7.25a1.25 1.25 0 0 1 0 2.1L7.9 21.25A1.25 1.25 0 0 1 6 20.2V4.75Z'} />
    </svg>
);

const RestartIcon = () => (
    <svg
        viewBox={'0 0 24 24'}
        className={'h-3.5 w-3.5'}
        fill={'none'}
        stroke={'currentColor'}
        strokeWidth={'2.2'}
        strokeLinecap={'round'}
        strokeLinejoin={'round'}
    >
        <path d={'M21 12a9 9 0 1 1-2.64-6.36'} />
        <path d={'M21 3v6h-6'} />
    </svg>
);

const StopIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-3.5 w-3.5'} fill={'currentColor'}>
        <rect x={'5'} y={'5'} width={'14'} height={'14'} rx={'2.5'} />
    </svg>
);

export default ({ className }: PowerButtonProps) => {
    const [open, setOpen] = useState(false);
    const status = ServerContext.useStoreState((state) => state.status.value);
    const instance = ServerContext.useStoreState((state) => state.socket.instance);

    const killable = status === 'stopping';
    const onButtonClick = (
        action: PowerAction | 'kill-confirmed',
        e: React.MouseEvent<HTMLButtonElement, MouseEvent>
    ): void => {
        e.preventDefault();
        if (action === 'kill') {
            return setOpen(true);
        }

        if (instance) {
            setOpen(false);
            instance.send('set state', action === 'kill-confirmed' ? 'kill' : action);
        }
    };

    useEffect(() => {
        if (status === 'offline') {
            setOpen(false);
        }
    }, [status]);

    const baseBtn =
        'inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

    return (
        <div className={className}>
            <Dialog.Confirm
                open={open}
                hideCloseIcon
                onClose={() => setOpen(false)}
                title={'Forcibly Stop Process'}
                confirm={'Continue'}
                onConfirmed={onButtonClick.bind(this, 'kill-confirmed')}
            >
                Forcibly stopping a server can lead to data corruption.
            </Dialog.Confirm>
            <Can action={'control.start'}>
                <motion.button
                    whileHover={status === 'offline' ? { scale: 1.04 } : undefined}
                    whileTap={status === 'offline' ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    type={'button'}
                    className={`${baseBtn} bg-emerald-600 text-white border border-emerald-500/40 hover:bg-emerald-500`}
                    disabled={status !== 'offline'}
                    onClick={onButtonClick.bind(this, 'start')}
                >
                    <PlayIcon />
                    Start
                </motion.button>
            </Can>
            <Can action={'control.restart'}>
                <motion.button
                    whileHover={status ? { scale: 1.04 } : undefined}
                    whileTap={status ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    type={'button'}
                    className={`${baseBtn} bg-[#16161a] text-neutral-200 border border-white/10 hover:bg-[#222228] hover:text-white`}
                    disabled={!status}
                    onClick={onButtonClick.bind(this, 'restart')}
                >
                    <RestartIcon />
                    Restart
                </motion.button>
            </Can>
            <Can action={'control.stop'}>
                <motion.button
                    whileHover={status !== 'offline' ? { scale: 1.04 } : undefined}
                    whileTap={status !== 'offline' ? { scale: 0.95 } : undefined}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    type={'button'}
                    className={`${baseBtn} bg-red-600 text-white border border-red-500/40 hover:bg-red-500`}
                    disabled={status === 'offline'}
                    onClick={onButtonClick.bind(this, killable ? 'kill' : 'stop')}
                >
                    <StopIcon />
                    {killable ? 'Kill' : 'Stop'}
                </motion.button>
            </Can>
        </div>
    );
};
