import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import styles from './style.module.css';
import useFitText from 'use-fit-text';
import CopyOnClick from '@/components/elements/CopyOnClick';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    color?: string | undefined;
    icon: IconDefinition;
    children: React.ReactNode;
    className?: string;
}

export default ({ title, copyOnClick, icon, color, className, children }: StatBlockProps) => {
    const { fontSize, ref } = useFitText({ minFontSize: 8, maxFontSize: 500 });

    const isWarning = color === 'bg-yellow-500';
    const isDanger = color === 'bg-red-500';

    return (
        <CopyOnClick text={copyOnClick}>
            <div
                className={classNames(
                    styles.stat_block,
                    'bg-black/45 backdrop-blur-xl border border-white/10 hover:border-purple-400/30 hover:bg-black/55 transition-all duration-200',
                    className
                )}
            >
                <div
                    className={classNames(
                        styles.status_bar,
                        isDanger ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-purple-500/70'
                    )}
                />
                <div
                    className={classNames(
                        styles.icon,
                        isDanger
                            ? 'bg-rose-500/20 border border-rose-400/30 text-rose-300'
                            : isWarning
                            ? 'bg-amber-500/20 border border-amber-400/30 text-amber-300'
                            : 'bg-purple-500/15 border border-purple-400/25 text-purple-300'
                    )}
                >
                    <Icon icon={icon} />
                </div>
                <div className={'flex flex-col justify-center overflow-hidden w-full'}>
                    <p className={'font-header font-medium uppercase tracking-wider leading-tight text-[11px] text-white/50'}>
                        {title}
                    </p>
                    <div
                        ref={ref}
                        className={'mt-0.5 h-[1.65rem] w-full font-semibold text-white truncate'}
                        style={{ fontSize }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </CopyOnClick>
    );
};
