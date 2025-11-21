import type { ReactElement } from 'react';

import Event from '../pages/Event';
import Login from '../pages/Login';

export enum RouteNames {
  LOGIN = '/login',
  LOGOUT = '/logout',
  EVENT = '/',
  DEFAULT = '*',
}

export interface AppRoute {
  path: RouteNames | '*';
  element: ReactElement;
}

export const publicRoutes: AppRoute[] = [
  { path: RouteNames.LOGIN, element: <Login /> },
  { path: RouteNames.DEFAULT, element: <Login /> },
];

export const privateRoutes: AppRoute[] = [
  { path: RouteNames.EVENT, element: <Event /> },
  { path: RouteNames.LOGOUT, element: <Login /> },
  { path: RouteNames.DEFAULT, element: <Event /> },
];
