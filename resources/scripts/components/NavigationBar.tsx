import * as React from 'react';
import { useState, useMemo } from 'react';
import { Link, NavLink, useHistory, useLocation } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import { motion } from 'framer-motion';
import { ApplicationStore } from '@/state';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import Avatar from '@/components/Avatar';
import SearchModal from '@/components/dashboard/search/SearchModal';
import useEventListener from '@/plugins/useEventListener';
import { DesktopSidebar, Sidebar, SidebarLink, SidebarLinkItem } from '@/components/ui/Sidebar';
import { LiquidGlassTabBar, LiquidGlassTabItem } from '@/components/ui/LiquidGlassTabBar';

export interface NavigationBarProps {
    sectionLinks?: SidebarLinkItem[];
    sectionTitle?: string;
}

const DashboardIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-5 w-5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <rect width={'7'} height={'9'} x={'3'} y={'3'} rx={'1'} />
        <rect width={'7'} height={'5'} x={'14'} y={'3'} rx={'1'} />
        <rect width={'7'} height={'9'} x={'14'} y={'12'} rx={'1'} />
        <rect width={'7'} height={'5'} x={'3'} y={'16'} rx={'1'} />
    </svg>
);

const SearchIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-5 w-5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <circle cx={'11'} cy={'11'} r={'8'} />
        <path d={'m21 21-4.3-4.3'} />
    </svg>
);

const UserCogIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-5 w-5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <circle cx={'12'} cy={'8'} r={'4'} />
        <path d={'M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6'} />
    </svg>
);

const SettingsIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-5 w-5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <circle cx={'12'} cy={'12'} r={'3'} />
        <path d={'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z'} />
    </svg>
);

const LogOutIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-5 w-5'} fill={'none'} stroke={'currentColor'} strokeWidth={'2'} strokeLinecap={'round'} strokeLinejoin={'round'}>
        <path d={'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'} />
        <polyline points={'16 17 21 12 16 7'} />
        <line x1={'21'} x2={'9'} y1={'12'} y2={'12'} />
    </svg>
);

const MobileHomeIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-[20px] w-[20px]'} fill={'currentColor'} aria-hidden={'true'}>
        <path d={'M11.18 3.22a1.3 1.3 0 0 1 1.64 0l7.4 6.18c.49.41.78 1.02.78 1.66v7.44A2.5 2.5 0 0 1 18.5 21h-3.75a1 1 0 0 1-1-1v-4.25a1.75 1.75 0 0 0-3.5 0V20a1 1 0 0 1-1 1H5.5A2.5 2.5 0 0 1 3 18.5v-7.44c0-.64.29-1.25.78-1.66l7.4-6.18Z'} />
    </svg>
);

const MobileSearchIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-[20px] w-[20px]'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.4'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}>
        <circle cx={'11'} cy={'11'} r={'7'} />
        <path d={'m20 20-3.5-3.5'} />
    </svg>
);

const MobileProfileIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-[20px] w-[20px]'} fill={'currentColor'} aria-hidden={'true'}>
        <circle cx={'12'} cy={'7.75'} r={'4'} />
        <path d={'M4.25 19.25c0-3.38 3.47-5.75 7.75-5.75s7.75 2.37 7.75 5.75c0 .83-.67 1.5-1.5 1.5H5.75c-.83 0-1.5-.67-1.5-1.5Z'} />
    </svg>
);

const MobileAdminIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-[20px] w-[20px]'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}>
        <circle cx={'12'} cy={'12'} r={'3'} />
        <path d={'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z'} />
    </svg>
);

const MobileLogoutIcon = () => (
    <svg viewBox={'0 0 24 24'} className={'h-[20px] w-[20px]'} fill={'none'} stroke={'currentColor'} strokeWidth={'2.2'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}>
        <path d={'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'} />
        <polyline points={'16 17 21 12 16 7'} />
        <line x1={'21'} x2={'9'} y1={'12'} y2={'12'} />
    </svg>
);

export default ({ sectionLinks }: NavigationBarProps) => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data!.name);
    const username = useStoreState((state: ApplicationStore) => state.user.data!.username);
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data!.rootAdmin);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [searchVisible, setSearchVisible] = useState(false);
    const [open, setOpen] = useState(false);
    const location = useLocation();
    const history = useHistory();

    useEventListener('keydown', (e: KeyboardEvent) => {
        if (['input', 'textarea'].indexOf(((e.target as HTMLElement).tagName || 'input').toLowerCase()) < 0) {
            if (!searchVisible && e.metaKey && e.key.toLowerCase() === '/') {
                setSearchVisible(true);
            }
        }
    });

    const onTriggerLogout = () => {
        setIsLoggingOut(true);
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error this is valid
            window.location = '/auth/login';
        });
    };

    const hasSectionLinks = Boolean(sectionLinks && sectionLinks.length > 0);

    const desktopLinks: SidebarLinkItem[] = useMemo(() => {
        if (hasSectionLinks && sectionLinks) {
            return sectionLinks;
        }

        const items: SidebarLinkItem[] = [
            {
                label: 'Dashboard',
                to: '/',
                active: location.pathname === '/',
                icon: <DashboardIcon />,
            },
            {
                label: 'Search',
                onClick: () => setSearchVisible(true),
                active: searchVisible,
                icon: <SearchIcon />,
            },
            {
                label: 'Account',
                to: '/account',
                active: location.pathname.startsWith('/account'),
                icon: <UserCogIcon />,
            },
        ];

        if (rootAdmin) {
            items.push({
                label: 'Admin',
                href: '/admin',
                icon: <SettingsIcon />,
            });
        }

        items.push({
            label: 'Logout',
            onClick: onTriggerLogout,
            icon: <LogOutIcon />,
        });

        return items;
    }, [hasSectionLinks, sectionLinks, location.pathname, rootAdmin, searchVisible]);

    const mobileItems: LiquidGlassTabItem[] = useMemo(() => {
        const items: LiquidGlassTabItem[] = [
            { id: 'dashboard', label: 'Home', icon: <MobileHomeIcon /> },
            { id: 'search', label: 'Search', icon: <MobileSearchIcon /> },
            { id: 'account', label: 'Account', icon: <MobileProfileIcon /> },
        ];

        if (rootAdmin) {
            items.push({ id: 'admin', label: 'Admin', icon: <MobileAdminIcon /> });
        }

        items.push({ id: 'logout', label: 'Logout', icon: <MobileLogoutIcon /> });
        return items;
    }, [rootAdmin]);

    const activeMobileTab = useMemo(() => {
        if (searchVisible) return 'search';
        if (location.pathname.startsWith('/account')) return 'account';
        return 'dashboard';
    }, [location.pathname, searchVisible]);

    const handleMobileTabChange = (id: string) => {
        if (id === 'dashboard') {
            setSearchVisible(false);
            if (location.pathname !== '/') history.push('/');
        } else if (id === 'search') {
            setSearchVisible(true);
        } else if (id === 'account') {
            setSearchVisible(false);
            if (!location.pathname.startsWith('/account')) history.push('/account');
        } else if (id === 'admin') {
            window.location.href = '/admin';
        } else if (id === 'logout') {
            onTriggerLogout();
        }
    };

    return (
        <>
            <SpinnerOverlay visible={isLoggingOut} />
            {searchVisible && <SearchModal appear visible={searchVisible} onDismissed={() => setSearchVisible(false)} />}

            {/* Single unified Desktop hover-expand Sidebar (md and up) */}
            <Sidebar open={open} setOpen={setOpen}>
                <DesktopSidebar className={'justify-between gap-4'}>
                    <div className={'flex flex-col flex-1 overflow-y-auto overflow-x-hidden'}>
                        {/* Brand logo button — always navigates to home Dashboard (/) */}
                        <Link
                            to={'/'}
                            title={'Back to Home'}
                            className={
                                'font-normal flex items-center gap-3 text-sm text-white py-2 px-2 rounded-xl hover:bg-white/10 transition-colors no-underline relative z-20'
                            }
                        >
                            <div className={'h-6 w-6 bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0'} />
                            {open && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className={'font-semibold text-base text-white whitespace-pre truncate'}
                                >
                                    {name}
                                </motion.span>
                            )}
                        </Link>

                        <div className={'mt-6 flex flex-col gap-1'}>
                            {desktopLinks.map((link) => (
                                <SidebarLink key={link.label} link={link} />
                            ))}
                        </div>
                    </div>

                    <div className={'pt-3 border-t border-white/10 flex flex-col gap-1'}>
                        {hasSectionLinks && (
                            <SidebarLink
                                link={{
                                    label: 'Logout',
                                    onClick: onTriggerLogout,
                                    icon: <LogOutIcon />,
                                }}
                            />
                        )}
                        <SidebarLink
                            link={{
                                label: username || 'Account',
                                to: '/account',
                                active: location.pathname.startsWith('/account'),
                                icon: (
                                    <span className={'flex items-center w-6 h-6 rounded-full overflow-hidden flex-shrink-0'}>
                                        <Avatar.User />
                                    </span>
                                ),
                            }}
                        />
                    </div>
                </DesktopSidebar>
            </Sidebar>

            {/* Mobile horizontal sub-navigation strip when on Account or Server pages */}
            {hasSectionLinks && sectionLinks && (
                <div className={'no-scrollbar sticky top-0 z-30 flex items-center gap-2 overflow-x-auto bg-black/70 backdrop-blur-xl border-b border-white/10 px-3 py-3 md:hidden'}>
                    <Link
                        to={'/'}
                        className={'flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 text-white text-sm font-semibold whitespace-nowrap no-underline flex-shrink-0'}
                    >
                        <span className={'h-4 w-4 bg-white rounded-br-md rounded-tr-sm rounded-tl-md rounded-bl-sm inline-block'} />
                        {name}
                    </Link>
                    {sectionLinks.map((item) =>
                        item.href ? (
                            <a
                                key={item.label}
                                href={item.href}
                                rel={'noreferrer'}
                                className={'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-neutral-300 hover:text-white bg-white/5 whitespace-nowrap no-underline flex-shrink-0'}
                            >
                                {item.label}
                            </a>
                        ) : (
                            <NavLink
                                key={item.label}
                                to={item.to || '/'}
                                exact={item.to === '/' || item.active}
                                className={
                                    item.active
                                        ? 'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-white bg-purple-600/40 border border-purple-400/40 whitespace-nowrap no-underline flex-shrink-0'
                                        : 'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-neutral-300 hover:text-white bg-white/5 whitespace-nowrap no-underline flex-shrink-0'
                                }
                            >
                                {item.label}
                            </NavLink>
                        )
                    )}
                </div>
            )}

            {/* Mobile Liquid Glass bottom Tab Bar (below md) */}
            <div className={'fixed bottom-4 left-0 right-0 z-50 flex justify-center px-4 md:hidden pointer-events-none'}>
                <div className={'pointer-events-auto w-full max-w-[450px] flex justify-center'}>
                    <LiquidGlassTabBar
                        items={mobileItems}
                        value={activeMobileTab}
                        onChange={handleMobileTabChange}
                    />
                </div>
            </div>
        </>
    );
};
