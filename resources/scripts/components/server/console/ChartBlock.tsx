import React from 'react';
import classNames from 'classnames';
import styles from '@/components/server/console/style.module.css';

interface ChartBlockProps {
    title: string;
    legend?: React.ReactNode;
    children: React.ReactNode;
}

export default ({ title, legend, children }: ChartBlockProps) => (
    <div
        className={classNames(
            styles.chart_container,
            'group border border-white/10 bg-black/45 backdrop-blur-xl transition-all duration-200 hover:border-purple-400/30'
        )}
    >
        <div className={'flex items-center justify-between px-4 py-3 border-b border-white/5'}>
            <h3 className={'font-header text-sm font-semibold tracking-wide text-white/85 transition-colors duration-150 group-hover:text-white'}>
                {title}
            </h3>
            {legend && <p className={'text-xs flex items-center text-white/60'}>{legend}</p>}
        </div>
        <div className={'z-10 px-2 pb-2 pt-2'}>{children}</div>
    </div>
);
