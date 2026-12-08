import React, { createContext, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import classNames from 'classnames';

export interface SidebarLinkItem {
    label: string;
    to?: string;
    href?: string;
    onClick?: () => void;
    active?: boolean;
    icon: React.ReactNode;
}

interface SidebarContextProps {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

export const useSidebar = (): SidebarContextProps => {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error('useSidebar must be used within a SidebarProvider');
    }
    return context;
};

export const SidebarProvider: React.FC<{
    children: React.ReactNode;
    open?: boolean;
    setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
    animate?: boolean;
}> = ({ children, open: openProp, setOpen: setOpenProp, animate = true }) => {
    const [openState, setOpenState] = useState(false);

    const open = openProp !== undefined ? openProp : openState;
    const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

    return <SidebarContext.Provider value={{ open, setOpen, animate }}>{children}</SidebarContext.Provider>;
};

export const Sidebar: React.FC<{
    children: React.ReactNode;
    open?: boolean;
    setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
    animate?: boolean;
}> = ({ children, open, setOpen, animate }) => (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
        {children}
    </SidebarProvider>
);

export const DesktopSidebar: React.FC<{
    className?: string;
    children: React.ReactNode;
}> = ({ className, children }) => {
    const { open, setOpen, animate } = useSidebar();

    return (
        <motion.aside
            className={classNames(
                'fixed top-0 left-0 z-40 h-screen px-3.5 py-5 hidden md:flex md:flex-col bg-black/55 backdrop-blur-xl border-r border-white/10 shadow-2xl flex-shrink-0 overflow-hidden',
                className
            )}
            initial={false}
            animate={{
                width: animate ? (open ? 260 : 68) : 260,
            }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            {children}
        </motion.aside>
    );
};

export const SidebarLink: React.FC<{
    link: SidebarLinkItem;
    className?: string;
}> = ({ link, className }) => {
    const { open, animate } = useSidebar();

    const sharedClasses = classNames(
        'flex items-center justify-start gap-3 group/sidebar px-2.5 py-2.5 rounded-xl transition-colors duration-150 no-underline w-full text-left cursor-pointer',
        link.active
            ? 'bg-purple-500/20 text-white border border-purple-400/25'
            : 'text-neutral-300 hover:text-white hover:bg-white/10 border border-transparent',
        className
    );

    const content = (
        <>
            <span className={'flex-shrink-0 flex items-center justify-center w-5 h-5'}>{link.icon}</span>
            <motion.span
                initial={false}
                animate={{
                    display: animate ? (open ? 'inline-block' : 'none') : 'inline-block',
                    opacity: animate ? (open ? 1 : 0) : 1,
                }}
                transition={{ duration: 0.15 }}
                className={'text-sm font-medium group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre inline-block'}
            >
                {link.label}
            </motion.span>
        </>
    );

    if (link.onClick) {
        return (
            <motion.button
                type={'button'}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                onClick={link.onClick}
                className={sharedClasses}
            >
                {content}
            </motion.button>
        );
    }

    if (link.href) {
        return (
            <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}>
                <a href={link.href} rel={'noreferrer'} className={sharedClasses}>
                    {content}
                </a>
            </motion.div>
        );
    }

    return (
        <motion.div whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}>
            <Link to={link.to || '/'} className={sharedClasses}>
                {content}
            </Link>
        </motion.div>
    );
};
