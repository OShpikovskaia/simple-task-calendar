import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

import { UserService } from '../../../api/UserService';
import type { IUser } from '../../../models/IUser';
import { delay } from '../../../utils/delay';
import { storage } from '../../../utils/storage';

export interface AuthState {
  isAuth: boolean;
  user: IUser | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isAuth: false,
  user: null,
  isLoading: false,
  error: null,
};

export const registerUser = createAsyncThunk<
  IUser,
  { username: string; password: string },
  { rejectValue: string }
>('auth/registerUser', async ({ username, password }, { rejectWithValue }) => {
  try {
    await delay(1000); // simulated request for 1 second
    const users = await UserService.getUsers();

    const exists = users.some((u) => u.username === username);
    if (exists) {
      return rejectWithValue('User with this name already exists');
    }

    const newUser: IUser = {
      id: crypto.randomUUID?.() ?? `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      username,
      password,
    };

    const updatedUsers = [...users, newUser];
    storage.setUsers(updatedUsers);
    storage.setAuth(username);

    return newUser;
  } catch {
    return rejectWithValue('Registration error');
  }
});

// login thunk
export const login = createAsyncThunk<
  IUser,
  { username: string; password: string },
  { rejectValue: string }
>('auth/login', async ({ username, password }, { rejectWithValue }) => {
  try {
    await delay(1000); // simulated request for 1 second
    const users = await UserService.getUsers(); // Promise<IUser[]>

    const user = users.find((u) => u.username === username && u.password === password);

    if (!user) {
      return rejectWithValue('Incorrect username or password');
    }

    storage.setAuth(user.username);

    return user;
  } catch {
    return rejectWithValue('Login error');
  }
});

// logout thunk
export const logout = createAsyncThunk('auth/logout', async () => {
  storage.clearAuth();
});

// restore session from localStorage
export const restoreSession = createAsyncThunk<IUser | null, void, { rejectValue: string }>(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const { isAuth, username } = storage.getAuth();
      if (!isAuth || !username) return null;

      const users = await UserService.getUsers();
      const user = users.find((u) => u.username === username) ?? null;

      return user;
    } catch {
      return rejectWithValue('Restore session error');
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<IUser | null>) {
      state.user = action.payload;
      state.isAuth = !!action.payload;
      if (!action.payload) {
        state.error = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // registerUser
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuth = true;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Registration error';
      })
      // login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuth = true;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuth = false;
        state.user = null;
        state.error = action.payload ?? 'Login error';
      })
      // logout
      .addCase(logout.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.isLoading = false;
        state.isAuth = false;
        state.user = null;
        state.error = null;
      })
      .addCase(logout.rejected, (state) => {
        state.isLoading = false;
        state.isAuth = false;
        state.user = null;
      })
      // restoreSession
      .addCase(restoreSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuth = !!action.payload;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isLoading = false;
        state.isAuth = false;
        state.user = null;
      });
  },
});

export const { setUser } = authSlice.actions;

export default authSlice.reducer;
