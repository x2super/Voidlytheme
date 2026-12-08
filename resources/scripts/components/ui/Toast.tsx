import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import classNames from 'classnames';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';

export type ToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

export interface ToastActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
}

export interface ToastOptions {
    id?: string;
    title?: string;
    description?: string;
    type?: ToastType;
    timeout?: number;
    actionProps?: ToastActionProps;
}

interface ToastItem extends ToastOptions {
    id: string;
    type: ToastType;
    createdAt: number;
}

type Listener = (toasts: ToastItem[]) => void;

let toastCounter = 0;
let toastList: ToastItem[] = [];
const listeners = new Set<Listener>();

function emit() {
    const snapshot = [...toastList];
    listeners.forEach((listener) => listener(snapshot));
}

function createId(): string {
    toastCounter += 1;
    return `toast-${Date.now()}-${toastCounter}`;
}

export const toast = {
    add(options: ToastOptions): string {
        const id = options.id || createId();
        const next: ToastItem = {
            ...options,
            id,
            type: options.type || 'default',
            createdAt: Date.now(),
        };
        const existingIndex = toastList.findIndex((item) => item.id === id);
        if (existingIndex >= 0) {
            toastList[existingIndex] = next;
        } else {
            toastList = [...toastList, next];
        }
        emit();
        return id;
    },

    update(id: string, options: Partial<ToastOptions>): void {
        const index = toastList.findIndex((item) => item.id === id);
        if (index === -1) return;
        toastList[index] = {
            ...toastList[index],
            ...options,
            id,
        };
        emit();
    },

    close(id: string): void {
        const next = toastList.filter((item) => item.id !== id);
        if (next.length !== toastList.length) {
            toastList = next;
            emit();
        }
    },

    clear(): void {
        if (toastList.length > 0) {
            toastList = [];
            emit();
        }
    },

    promise<T>(
        promise: Promise<T>,
        messages: {
            loading: ToastOptions;
            success: ToastOptions | ((data: T) => ToastOptions);
            error: ToastOptions | ((err: unknown) => ToastOptions);
        }
    ): Promise<T> {
        const id = toast.add({ ...messages.loading, type: 'loading', timeout: 0 });
        promise
            .then((data) => {
                const resolved = typeof messages.success === 'function' ? messages.success(data) : messages.success;
                toast.update(id, { ...resolved, type: resolved.type || 'success', timeout: resolved.timeout ?? 4500 });
            })
            .catch((err) => {
                const resolved = typeof messages.error === 'function' ? messages.error(err) : messages.error;
                toast.update(id, { ...resolved, type: resolved.type || 'error', timeout: resolved.timeout ?? 6000 });
            });
        return promise;
    },
};

const StatusIcon: React.FC<{ type: ToastType }> = ({ type }) => {
    switch (type) {
        case 'success':
            return (
                <svg viewBox={'0 0 24 24'} className={'h-4 w-4 text-emerald-400 flex-shrink-0'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
                    <circle cx={'12'} cy={'12'} r={'10'} />
                    <path d={'m9 12 2 2 4-4'} />
                </svg>
            );
        case 'error':
            return (
                <svg viewBox={'0 0 24 24'} className={'h-4 w-4 text-red-400 flex-shrink-0'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
                    <circle cx={'12'} cy={'12'} r={'10'} />
                    <line x1={'12'} x2={'12'} y1={'8'} y2={'12'} />
                    <line x1={'12'} x2={'12.01'} y1={'16'} y2={'16'} />
                </svg>
            );
        case 'warning':
            return (
                <svg viewBox={'0 0 24 24'} className={'h-4 w-4 text-amber-400 flex-shrink-0'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
                    <path d={'m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z'} />
                    <path d={'M12 9v4'} />
                    <path d={'M12 17h.01'} />
                </svg>
            );
        case 'info':
            return (
                <svg viewBox={'0 0 24 24'} className={'h-4 w-4 text-sky-400 flex-shrink-0'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
                    <circle cx={'12'} cy={'12'} r={'10'} />
                    <path d={'M12 16v-4'} />
                    <path d={'M12 8h.01'} />
                </svg>
            );
        case 'loading':
            return (
                <span className={'h-4 w-4 rounded-full border-2 border-purple-400 border-t-transparent animate-spin flex-shrink-0'} />
            );
        default:
            return null;
    }
};

const CloseIcon: React.FC = () => (
    <svg viewBox={'0 0 24 24'} className={'h-3.5 w-3.5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <path d={'M18 6 6 18'} />
        <path d={'m6 6 12 12'} />
    </svg>
);

const ToastCard: React.FC<{ item: ToastItem; defaultTimeout: number }> = ({ item, defaultTimeout }) => {
    const [paused, setPaused] = useState(false);
    const effectiveTimeout = item.timeout !== undefined ? item.timeout : item.type === 'loading' ? 0 : defaultTimeout;

    useEffect(() => {
        if (!effectiveTimeout || effectiveTimeout <= 0 || paused) return;
        const timer = window.setTimeout(() => {
            toast.close(item.id);
        }, effectiveTimeout);
        return () => window.clearTimeout(timer);
    }, [item.id, effectiveTimeout, paused]);

    const accentBorder = {
        default: 'border-white/15',
        success: 'border-emerald-500/30',
        error: 'border-red-500/35',
        warning: 'border-amber-500/35',
        info: 'border-sky-500/30',
        loading: 'border-purple-500/35',
    }[item.type];

    return (
        <motion.div
            layout
            role={'status'}
            aria-live={item.type === 'error' ? 'assertive' : 'polite'}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className={classNames(
                'pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border bg-neutral-900/90 px-4 py-3.5 text-neutral-100 shadow-2xl backdrop-blur-xl',
                accentBorder
            )}
        >
            <div className={'mt-0.5'}>
                <StatusIcon type={item.type} />
            </div>

            <div className={'flex-1 min-w-0'}>
                {item.title && <p className={'text-sm font-semibold leading-5 text-white'}>{item.title}</p>}
                {item.description && (
                    <p className={classNames('text-xs leading-relaxed text-neutral-300 break-words', item.title && 'mt-0.5')}>
                        {item.description}
                    </p>
                )}
                {item.actionProps && (
                    <button
                        type={'button'}
                        {...item.actionProps}
                        className={classNames(
                            'mt-2 inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-white/20 cursor-pointer',
                            item.actionProps.className
                        )}
                    />
                )}
            </div>

            <button
                type={'button'}
                aria-label={'Close notification'}
                onClick={() => toast.close(item.id)}
                className={'-mr-1 -mt-0.5 rounded-md p-1 text-neutral-400 transition hover:bg-white/10 hover:text-white cursor-pointer'}
            >
                <CloseIcon />
            </button>
        </motion.div>
    );
};

export interface ToasterProps {
    timeout?: number;
    limit?: number;
}

export const Toaster: React.FC<ToasterProps> = ({ timeout = 5000, limit = 5 }) => {
    const [items, setItems] = useState<ToastItem[]>(toastList);
    const flashes = useStoreState((state: ApplicationStore) => state.flashes.items);
    const seenFlashKeysRef = useRef<Set<string>>(new Set());

    useEffect(() => {
        const listener: Listener = (next) => setItems(next);
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, []);

    useEffect(() => {
        const currentKeys = new Set<string>();
        flashes.forEach((flash, idx) => {
            const fingerprint = `${flash.id || idx}:${flash.key || ''}:${flash.type}:${flash.title || ''}:${flash.message}`;
            currentKeys.add(fingerprint);
            if (!seenFlashKeysRef.current.has(fingerprint)) {
                toast.add({
                    id: `flash-${fingerprint}`,
                    type: flash.type || 'info',
                    title: flash.title || (flash.type ? flash.type.charAt(0).toUpperCase() + flash.type.slice(1) : 'Notice'),
                    description: flash.message,
                });
            }
        });
        seenFlashKeysRef.current = currentKeys;
    }, [flashes]);

    const visibleItems = items.slice(-limit);

    return (
        <div
            aria-label={'Notifications'}
            className={
                'pointer-events-none fixed bottom-24 right-4 left-4 md:left-auto md:bottom-6 md:right-6 z-[100] flex flex-col gap-2.5 md:w-[360px]'
            }
        >
            <AnimatePresence initial={false}>
                {visibleItems.map((item) => (
                    <ToastCard key={item.id} item={item} defaultTimeout={timeout} />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default Toaster;
