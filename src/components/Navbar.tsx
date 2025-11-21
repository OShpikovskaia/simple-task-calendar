import type { FC } from 'react';

import { LoginOutlined } from '@ant-design/icons';
import { Flex, Layout, Menu, type MenuProps } from 'antd';
import { useNavigate } from 'react-router-dom';

import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { RouteNames } from '../router';
import { logout } from '../store/reducers/auth/authSlice';

type MenuItem = Required<MenuProps>['items'][number];

const getMenuLoginLabel = (isAuth: boolean) => (isAuth ? 'Logout' : 'Login');

const Navbar: FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { isAuth, user } = useAppSelector((state) => state.auth);

  const menuItems: MenuItem[] = [
    {
      key: isAuth ? RouteNames.LOGOUT : RouteNames.LOGIN,
      label: getMenuLoginLabel(isAuth),
      icon: <LoginOutlined />,
    },
  ];

  const actionHandler: MenuProps['onClick'] = async ({ key }) => {
    if (key === RouteNames.LOGOUT && isAuth) {
      dispatch(logout());
      navigate(RouteNames.LOGIN);
    }

    if (key === RouteNames.LOGIN && !isAuth) {
      navigate(RouteNames.LOGIN);
    }
  };

  return (
    <Layout.Header className="header">
      <Flex justify="flex-end" align="center" style={{ height: 64 }}>
        {isAuth && <div style={{ color: 'white', paddingRight: '10px' }}>{user?.username}</div>}
        <Menu theme="dark" items={menuItems} onClick={actionHandler} />
      </Flex>
    </Layout.Header>
  );
};

export default Navbar;
