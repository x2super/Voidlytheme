import TransferListener from '@/components/server/TransferListener';
import React, { useEffect, useMemo, useState } from 'react';
import { Route, Switch, useRouteMatch } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';
import TransitionRouter from '@/TransitionRouter';
import WebsocketHandler from '@/components/server/WebsocketHandler';
import { ServerContext } from '@/state/server';
import Spinner from '@/components/elements/Spinner';
import { NotFound, ServerError } from '@/components/elements/ScreenBlock';
import { httpErrorToHuman } from '@/api/http';
import { useStoreState } from 'easy-peasy';
import InstallListener from '@/components/server/InstallListener';
import ErrorBoundary from '@/components/elements/ErrorBoundary';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLinkAlt } from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'react-router';
import ConflictStateRenderer from '@/components/server/ConflictStateRenderer';
import PermissionRoute from '@/components/elements/PermissionRoute';
import routes from '@/routers/routes';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SidebarLinkItem } from '@/components/ui/Sidebar';

export default () => {
    const match = useRouteMatch<{ id: string }>();
    const location = useLocation();

    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const [error, setError] = useState('');

    const id = ServerContext.useStoreState((state) => state.server.data?.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data?.uuid);
    const permissions = ServerContext.useStoreState((state) => state.server.permissions);
    const inConflictState = ServerContext.useStoreState((state) => state.server.inConflictState);
    const serverId = ServerContext.useStoreState((state) => state.server.data?.internalId);
    const getServer = ServerContext.useStoreActions((actions) => actions.server.getServer);
    const clearServerState = ServerContext.useStoreActions((actions) => actions.clearServerState);

    const to = (value: string, url = false) => {
        if (value === '/') {
            return url ? match.url : match.path;
        }
        return `${(url ? match.url : match.path).replace(/\/*$/, '')}/${value.replace(/^\/+/, '')}`;
    };

    useEffect(
        () => () => {
            clearServerState();
        },
        []
    );

    useEffect(() => {
        setError('');

        getServer(match.params.id).catch((error) => {
            console.error(error);
            setError(httpErrorToHuman(error));
        });

        return () => {
            clearServerState();
        };
    }, [match.params.id]);

    const serverLinks: SidebarLinkItem[] | undefined = useMemo(() => {
        if (!uuid || !id) {
            return undefined;
        }

        const hasPermission = (perm?: string | string[] | null) => {
            if (!perm || permissions.includes('*')) return true;
            const list = Array.isArray(perm) ? perm : [perm];
            return list.some((p) => permissions.includes(p));
        };

        const current = location.pathname.replace(/\/$/, '');
        const links: SidebarLinkItem[] = routes.server
            .filter((route) => !!route.name && hasPermission(route.permission))
            .map((route) => {
                const target = to(route.path, true).replace(/\/$/, '');
                return {
                    label: route.name!,
                    to: target,
                    active: route.exact ? current === target : current.startsWith(target),
                    icon: <FontAwesomeIcon icon={route.iconProp as IconProp} className={'h-4 w-4'} />,
                };
            });

        if (rootAdmin) {
            links.push({
                label: 'Admin',
                href: `/admin/servers/view/${serverId}`,
                icon: <FontAwesomeIcon icon={faExternalLinkAlt} className={'h-4 w-4'} />,
            });
        }

        return links;
    }, [uuid, id, permissions, location.pathname, rootAdmin, serverId, match.url]);

    return (
        <React.Fragment key={'server-router'}>
            <NavigationBar sectionLinks={serverLinks} />
            <div className={'md:pl-[84px] md:pr-6 pt-2 pb-24 md:pb-10'}>
                {!uuid || !id ? (
                    error ? (
                        <ServerError message={error} />
                    ) : (
                        <Spinner size={'large'} centered />
                    )
                ) : (
                    <>
                        <InstallListener />
                        <TransferListener />
                        <WebsocketHandler />
                        {inConflictState && (!rootAdmin || (rootAdmin && !location.pathname.endsWith(`/server/${id}`))) ? (
                            <ConflictStateRenderer />
                        ) : (
                            <ErrorBoundary>
                                <TransitionRouter>
                                    <Switch location={location}>
                                        {routes.server.map(({ path, permission, component: Component }) => (
                                            <PermissionRoute key={path} permission={permission} path={to(path)} exact>
                                                <Spinner.Suspense>
                                                    <Component />
                                                </Spinner.Suspense>
                                            </PermissionRoute>
                                        ))}
                                        <Route path={'*'} component={NotFound} />
                                    </Switch>
                                </TransitionRouter>
                            </ErrorBoundary>
                        )}
                    </>
                )}
            </div>
        </React.Fragment>
    );
};
