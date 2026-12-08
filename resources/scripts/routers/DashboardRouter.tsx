import React, { useMemo } from 'react';
import { Route, Switch } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';
import DashboardContainer from '@/components/dashboard/DashboardContainer';
import { NotFound } from '@/components/elements/ScreenBlock';
import TransitionRouter from '@/TransitionRouter';
import { useLocation } from 'react-router';
import Spinner from '@/components/elements/Spinner';
import routes from '@/routers/routes';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SidebarLinkItem } from '@/components/ui/Sidebar';

export default () => {
    const location = useLocation();

    const accountLinks: SidebarLinkItem[] | undefined = useMemo(() => {
        if (!location.pathname.startsWith('/account')) {
            return undefined;
        }
        return routes.account
            .filter((route) => !!route.name)
            .map(({ path, name, exact = false, iconProp }) => {
                const target = `/account/${path}`.replace('//', '/').replace(/\/$/, '') || '/account';
                const current = location.pathname.replace(/\/$/, '') || '/';
                return {
                    label: name!,
                    to: target,
                    active: exact ? current === target : current.startsWith(target),
                    icon: <FontAwesomeIcon icon={iconProp as IconProp} className={'h-4 w-4'} />,
                };
            });
    }, [location.pathname]);

    return (
        <>
            <NavigationBar sectionLinks={accountLinks} />

            <div className={'md:pl-[84px] md:pr-6 pt-2 pb-24 md:pb-10'}>
                <TransitionRouter>
                    <React.Suspense fallback={<Spinner centered />}>
                        <Switch location={location}>
                            <Route path={'/'} exact>
                                <DashboardContainer />
                            </Route>
                            {routes.account.map(({ path, component: Component }) => (
                                <Route key={path} path={`/account/${path}`.replace('//', '/')} exact>
                                    <Component />
                                </Route>
                            ))}
                            <Route path={'*'}>
                                <NotFound />
                            </Route>
                        </Switch>
                    </React.Suspense>
                </TransitionRouter>
            </div>
        </>
    );
};
