import type { FC } from 'react';

import { Route, Routes } from 'react-router-dom';

import { useAppSelector } from '../hooks/useAppSelector';
import { privateRoutes, publicRoutes, type AppRoute } from '../router';

const AppRouter: FC = () => {
  const { isAuth } = useAppSelector((state) => state.auth);
  const routesToRender: AppRoute[] = isAuth ? privateRoutes : publicRoutes;

  return (
    <Routes>
      {routesToRender.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
    </Routes>
  );
};

export default AppRouter;
