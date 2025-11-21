import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';

import { UserService } from '../../../api/UserService';
import type { IEvent, NewEventPayload } from '../../../models/IEvent';
import type { IUser } from '../../../models/IUser';
import { delay } from '../../../utils/delay';
import { storage } from '../../../utils/storage';

export interface EventState {
  events: IEvent[];
  guests: IUser[];
  isLoading: boolean;
  error: string | null;
}

const initialState: EventState = {
  events: [],
  guests: [],
  isLoading: false,
  error: null,
};

export const fetchGuests = createAsyncThunk<IUser[], void, { rejectValue: string }>(
  'event/fetchGuests',
  async (_, { rejectWithValue }) => {
    try {
      const data = await UserService.getUsers();
      return data;
    } catch {
      return rejectWithValue('Fetch guests error');
    }
  },
);

export const fetchEvents = createAsyncThunk<
  IEvent[],
  { username: string },
  { rejectValue: string }
>('event/fetchEvents', async ({ username }, { rejectWithValue }) => {
  try {
    const events = storage.getEvents();
    const currentUserEvents = events.filter(
      (event) => event.author === username || event.guest === username,
    );
    return currentUserEvents;
  } catch {
    return rejectWithValue('Fetch events error');
  }
});

export const createEvent = createAsyncThunk<IEvent, NewEventPayload, { rejectValue: string }>(
  'event/createEvent',
  async (event, { rejectWithValue }) => {
    try {
      await delay(1000); // simulated request for 1 second

      const events = storage.getEvents();

      const newEvent: IEvent = {
        ...event,
        id: crypto.randomUUID?.() ?? `${Date.now()}_${Math.random().toString(16).slice(2)}`,
        completed: false,
      };

      const updated = [...events, newEvent];
      storage.setEvents(updated);

      return newEvent;
    } catch {
      return rejectWithValue('Create event error');
    }
  },
);

export const toggleEventCompleted = createAsyncThunk<
  IEvent[],
  { username: string; id: string },
  { rejectValue: string }
>('event/toggleEventCompleted', async ({ username, id }, { rejectWithValue }) => {
  try {
    const events = storage.getEvents();

    // find matching event(s) and flip 'completed'
    const updatedEvents = events.map((event) =>
      event.id === id ? { ...event, completed: !event.completed } : event,
    );

    storage.setEvents(updatedEvents);

    // return only events for current user
    const currentUserEvents = updatedEvents.filter(
      (e) => e.author === username || e.guest === username,
    );

    return currentUserEvents;
  } catch {
    return rejectWithValue('Toggle event completion error');
  }
});

const eventSlice = createSlice({
  name: 'event',
  initialState,
  reducers: {
    setEvents(state, action: PayloadAction<IEvent[]>) {
      state.events = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchGuests
      .addCase(fetchGuests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGuests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.guests = action.payload;
      })
      .addCase(fetchGuests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Fetch guests error';
      })
      // fetchEvents
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Fetch events error';
      })
      // createEvent
      .addCase(createEvent.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events.push(action.payload);
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Create event error';
      })
      // toggleEventCompleted
      .addCase(toggleEventCompleted.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(toggleEventCompleted.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
      })
      .addCase(toggleEventCompleted.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Toggle event completion error';
      });
  },
});

export const { setEvents } = eventSlice.actions;

export default eventSlice.reducer;
