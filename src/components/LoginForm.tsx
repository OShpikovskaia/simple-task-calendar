import { useState, type FC } from 'react';

import { Button, Form, Input, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';

import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { RouteNames } from '../router';
import { login, registerUser } from '../store/reducers/auth/authSlice';
import { rules } from '../utils/rules';

interface LoginFormFields {
  username: string;
  password: string;
}

const LoginForm: FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [form] = Form.useForm<LoginFormFields>();
  const { error, isLoading } = useAppSelector((state) => state.auth);

  const handleSubmit = ({ username, password }: LoginFormFields) => {
    if (mode === 'login') {
      dispatch(login({ username, password }));
    } else {
      dispatch(registerUser({ username, password }));
    }

    navigate(RouteNames.EVENT);
  };

  return (
    <Form form={form} onFinish={handleSubmit}>
      {mode === 'register' && (
        <Typography.Text
          type="secondary"
          style={{ marginBottom: 8, display: 'block', textAlign: 'center' }}
        >
          Registration
        </Typography.Text>
      )}
      {error && (
        <Typography.Text type="danger" style={{ marginBottom: 8, display: 'block' }}>
          {error}
        </Typography.Text>
      )}

      <Form.Item
        label="Username"
        name="username"
        rules={[rules.required('Please input your username!')]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        label="Password"
        name="password"
        rules={[rules.required('Please input your password!')]}
      >
        <Input.Password />
      </Form.Item>

      <Form.Item>
        <Space>
          <Button
            type={mode === 'login' ? 'primary' : 'default'}
            htmlType="submit"
            loading={isLoading && mode === 'login'}
            disabled={isLoading}
            onClick={() => setMode('login')}
          >
            Login
          </Button>

          <Button
            type={mode === 'register' ? 'primary' : 'default'}
            htmlType="submit"
            loading={isLoading && mode === 'register'}
            disabled={isLoading}
            onClick={() => setMode('register')}
          >
            Register
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default LoginForm;
