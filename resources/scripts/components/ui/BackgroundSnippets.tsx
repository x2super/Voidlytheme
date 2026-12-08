import React from 'react';

export const LightGridBackground: React.FC = () => (
    <div
        aria-hidden={'true'}
        className={
            'fixed inset-0 z-0 h-full w-full pointer-events-none bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]'
        }
    >
        <div
            className={'absolute inset-0'}
            style={{ background: 'radial-gradient(circle 800px at 100% 200px, #d5c5ff, transparent)' }}
        />
    </div>
);

export const DarkPurpleRadialBackground: React.FC = () => (
    <div
        aria-hidden={'true'}
        className={'fixed inset-0 z-0 h-full w-full pointer-events-none'}
        style={{ background: 'radial-gradient(125% 125% at 50% 10%, #000 40%, #63e 100%)' }}
    />
);

export default DarkPurpleRadialBackground;
