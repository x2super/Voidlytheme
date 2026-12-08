import React, { useEffect, useMemo, useState } from 'react';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import { ServerContext } from '@/state/server';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import UptimeDuration from '@/components/server/UptimeDuration';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import classNames from 'classnames';
import { capitalize } from '@/lib/strings';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { getServerExpirationInfo } from '@/lib/expiration';

type Stats = Record<'memory' | 'cpu' | 'disk' | 'uptime' | 'rx' | 'tx', number>;

const clampPercent = (val: number, max: number): number => {
    if (!max || max <= 0) return 0;
    return Math.max(0, Math.min(100, (val / max) * 100));
};

const MiniBar = ({ percent }: { percent: number }) => (
    <div className={'mt-2 h-[3px] w-full rounded-full bg-white/10 overflow-hidden'}>
        <div
            className={'h-full rounded-full bg-purple-500 transition-all duration-300'}
            style={{ width: `${percent.toFixed(1)}%` }}
        />
    </div>
);

const CpuSparkline = ({ values, max }: { values: number[]; max: number }) => {
    const width = 260;
    const height = 52;
    const safeMax = Math.max(max || 100, ...values, 10);
    const pts = values.length > 1 ? values : [0, ...values];

    const coords = pts.map((v, i) => {
        const x = (i / Math.max(1, pts.length - 1)) * width;
        const y = height - 6 - (Math.max(0, v) / safeMax) * (height - 14);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className={'mt-3 w-full h-14 overflow-visible'} preserveAspectRatio={'none'}>
            <line x1={'0'} y1={height - 4} x2={width} y2={height - 4} stroke={'rgba(255,255,255,0.06)'} strokeWidth={'1'} />
            <polyline
                fill={'none'}
                stroke={'#a855f7'}
                strokeWidth={'1.75'}
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
                points={coords.join(' ')}
            />
        </svg>
    );
};

const ServerDetailsBlock = ({ className }: { className?: string }) => {
    const [stats, setStats] = useState<Stats>({ memory: 0, cpu: 0, disk: 0, uptime: 0, tx: 0, rx: 0 });
    const [cpuHistory, setCpuHistory] = useState<number[]>([18, 22, 19, 25, 24, 28, 26, 30]);

    const status = ServerContext.useStoreState((state) => state.status.value);
    const connected = ServerContext.useStoreState((state) => state.socket.connected);
    const instance = ServerContext.useStoreState((state) => state.socket.instance);
    const serverData = ServerContext.useStoreState((state) => state.server.data!);
    const limits = serverData.limits;
    const expiration = getServerExpirationInfo({
        expiresAt: serverData.expiresAt,
        autoSuspendedAt: serverData.autoSuspendedAt,
        suspendAt: serverData.suspendAt,
        deleteAt: serverData.deleteAt,
        status: serverData.status,
    });

    const textLimits = useMemo(
        () => ({
            cpu: limits?.cpu ? `${limits.cpu}%` : '∞',
            memory: limits?.memory ? bytesToString(mbToBytes(limits.memory)) : '∞',
            disk: limits?.disk ? bytesToString(mbToBytes(limits.disk)) : '∞',
        }),
        [limits]
    );

    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((a) => a.isDefault);
        return !match ? 'n/a' : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    useEffect(() => {
        if (!connected || !instance) return;
        instance.send(SocketRequest.SEND_STATS);
    }, [instance, connected]);

    useWebsocketEvent(SocketEvent.STATS, (data) => {
        let parsed: any = {};
        try {
            parsed = JSON.parse(data);
        } catch (e) {
            return;
        }

        const cpuVal = Number(parsed.cpu_absolute || 0);
        setStats({
            memory: parsed.memory_bytes || 0,
            cpu: cpuVal,
            disk: parsed.disk_bytes || 0,
            tx: parsed.network?.tx_bytes || 0,
            rx: parsed.network?.rx_bytes || 0,
            uptime: parsed.uptime || 0,
        });
        setCpuHistory((prev) => [...prev.slice(-23), cpuVal]);
    });

    const cpuPct = status === 'offline' ? 0 : clampPercent(stats.cpu, limits.cpu || 100);
    const memPct = status === 'offline' ? 0 : clampPercent(stats.memory, mbToBytes(limits.memory || 1));
    const diskPct = clampPercent(stats.disk, mbToBytes(limits.disk || 1));

    return (
        <div
            className={classNames(
                'rounded-lg border border-white/10 bg-[#0d0d11]/90 backdrop-blur-xl divide-y divide-white/[0.07] text-xs shadow-xl',
                className
            )}
        >
            {/* Address */}
            <CopyOnClick text={allocation}>
                <div className={'flex items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-white/[0.03] transition-colors'}>
                    <span className={'text-neutral-400'}>Address</span>
                    <span className={'font-mono font-medium text-neutral-100 truncate'}>{allocation}</span>
                </div>
            </CopyOnClick>

            {/* Uptime */}
            <div className={'flex items-center justify-between gap-2 px-4 py-3'}>
                <span className={'text-neutral-400'}>Uptime</span>
                <span className={'font-medium text-neutral-100'}>
                    {status === null ? (
                        'Offline'
                    ) : stats.uptime > 0 ? (
                        <UptimeDuration uptime={stats.uptime / 1000} />
                    ) : (
                        capitalize(status)
                    )}
                </span>
            </div>

            {/* Rental Expiration */}
            {expiration.phase !== 'none' && (
                <div className={'flex items-center justify-between gap-2 px-4 py-3'} title={expiration.detailText}>
                    <span className={'text-neutral-400'}>Rental</span>
                    <span
                        className={classNames(
                            'font-medium text-right',
                            expiration.phase === 'suspended_pending_delete'
                                ? 'text-red-400'
                                : expiration.phase === 'grace'
                                ? 'text-orange-400'
                                : expiration.phase === 'expiring_soon'
                                ? 'text-amber-300'
                                : 'text-purple-300'
                        )}
                    >
                        {expiration.shortText}
                    </span>
                </div>
            )}

            {/* CPU */}
            <div className={'px-4 py-3'}>
                <div className={'flex items-center justify-between gap-2'}>
                    <span className={'text-neutral-400'}>CPU</span>
                    <span className={'font-medium text-neutral-100'}>
                        {status === 'offline' ? '0%' : `${stats.cpu.toFixed(0)}%`}
                        <span className={'text-neutral-400'}> / {textLimits.cpu}</span>
                    </span>
                </div>
                <MiniBar percent={cpuPct} />
            </div>

            {/* Memory */}
            <div className={'px-4 py-3'}>
                <div className={'flex items-center justify-between gap-2'}>
                    <span className={'text-neutral-400'}>Memory</span>
                    <span className={'font-medium text-neutral-100'}>
                        {status === 'offline' ? '0 B' : bytesToString(stats.memory)}
                        <span className={'text-neutral-400'}> / {textLimits.memory}</span>
                    </span>
                </div>
                <MiniBar percent={memPct} />
            </div>

            {/* Disk */}
            <div className={'px-4 py-3'}>
                <div className={'flex items-center justify-between gap-2'}>
                    <span className={'text-neutral-400'}>Disk</span>
                    <span className={'font-medium text-neutral-100'}>
                        {bytesToString(stats.disk)}
                        <span className={'text-neutral-400'}> / {textLimits.disk}</span>
                    </span>
                </div>
                <MiniBar percent={diskPct} />
            </div>

            {/* Network */}
            <div className={'flex items-center justify-between gap-2 px-4 py-3'}>
                <span className={'text-neutral-400'}>Network</span>
                <span className={'font-medium text-neutral-100 text-right truncate'}>
                    {status === 'offline'
                        ? 'Offline'
                        : `${bytesToString(stats.rx)} in, ${bytesToString(stats.tx)} out`}
                </span>
            </div>

            {/* CPU Sparkline */}
            <div className={'px-4 py-3'}>
                <p className={'text-neutral-400 text-xs'}>CPU, last 5 minutes</p>
                <CpuSparkline values={cpuHistory} max={limits.cpu || 100} />
            </div>
        </div>
    );
};

export default ServerDetailsBlock;
