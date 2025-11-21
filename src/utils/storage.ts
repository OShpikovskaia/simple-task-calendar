import type { IEvent } from '../models/IEvent';
import type { IUser } from '../models/IUser';

const generateId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}_${Math.random().toString(16).slice(2)}`;

export const storage = {
  getAuth() {
    const isAuth = localStorage.getItem('isAuth') === 'true';
    const username = localStorage.getItem('username') ?? '';
    return { isAuth, username };
  },
  setAuth(username: string) {
    localStorage.setItem('isAuth', 'true');
    localStorage.setItem('username', username);
  },
  clearAuth() {
    localStorage.removeItem('isAuth');
    localStorage.removeItem('username');
  },
  getEvents(): IEvent[] {
    try {
      const raw = JSON.parse(localStorage.getItem('events') ?? '[]') as Array<
        Partial<IEvent> & { date: string; description: string; author: string; guest: string }
      >;

      const events: IEvent[] = raw.map((event) => ({
        id: event.id ?? generateId(),
        author: event.author,
        guest: event.guest,
        date: event.date,
        description: event.description,
        completed: event.completed ?? false,
      }));

      if (raw.some((e) => !e.id)) {
        localStorage.setItem('events', JSON.stringify(events));
      }

      return events;
    } catch {
      return [];
    }
  },

  setEvents(events: IEvent[]) {
    localStorage.setItem('events', JSON.stringify(events));
  },

  getUsers(): IUser[] {
    try {
      return JSON.parse(localStorage.getItem('users') ?? '[]') as IUser[];
    } catch {
      return [];
    }
  },

  setUsers(users: IUser[]) {
    localStorage.setItem('users', JSON.stringify(users));
  },
};
