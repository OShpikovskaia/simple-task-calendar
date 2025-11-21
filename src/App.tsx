import { useEffect, type FC } from 'react';

import { Layout } from 'antd';

import AppRouter from './components/AppRouter';
import Navbar from './components/Navbar';
import { useAppDispatch } from './hooks/useAppDispatch';
import { restoreSession } from './store/reducers/auth/authSlice';
import './App.css';

const App: FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <Layout>
      <Navbar />
      <Layout.Content>
        <AppRouter />
      </Layout.Content>
    </Layout>
  );
};

export default App;
