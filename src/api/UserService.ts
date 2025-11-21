// src/api/UserService.ts
import axios from 'axios';

import type { IUser } from '../models/IUser';
import { storage } from '../utils/storage';

const USERS_URL = `${import.meta.env.BASE_URL}mockUsers.json`;

export const UserService = {
  async getUsers(): Promise<IUser[]> {
    const stored = storage.getUsers();
    if (stored.length > 0) {
      return stored;
    }

    const response = await axios.get<IUser[]>(USERS_URL);

    const users = response.data.map((user) => ({
      id: user.id,
      username: user.username,
      password: user.password,
    }));

    storage.setUsers(users);

    return users;
  },
};
