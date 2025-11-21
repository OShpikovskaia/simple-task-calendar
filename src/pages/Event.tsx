import { useEffect, useState, type FC } from 'react';

import { Button, Layout, Modal, Row } from 'antd';

import EventCalendar from '../components/EventCalendar';
import EventForm from '../components/EventForm';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import type { NewEventPayload } from '../models/IEvent';
import {
  fetchGuests,
  fetchEvents,
  createEvent,
  toggleEventCompleted,
} from '../store/reducers/event/eventSlice';

const Event: FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const dispatch = useAppDispatch();

  const { guests, events, isLoading, error } = useAppSelector((state) => state.event);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!user?.username) return;

    dispatch(fetchGuests());
    dispatch(fetchEvents({ username: user.username }));
  }, [dispatch, user?.username]);

  const handleCreateEvent = async (event: NewEventPayload) => {
    if (!user?.username) return;
    const eventWithAuthor = user?.username ? { ...event, author: user.username } : event;

    try {
      await dispatch(createEvent(eventWithAuthor)).unwrap();
      setIsOpen(false);
    } finally {
      setIsOpen(false);
    }
  };

  const handleToggleCompleted = (eventId: string) => {
    if (!user?.username) return;

    dispatch(toggleEventCompleted({ username: user.username, id: eventId }));
  };

  return (
    <Layout>
      <EventCalendar
        events={events}
        onToggleCompleted={handleToggleCompleted}
        currentUsername={user?.username}
      />
      <Row justify="center" style={{ padding: '15px' }} className="site-button-ghost-wrapper">
        <Button type="primary" ghost onClick={() => setIsOpen(true)}>
          Add event
        </Button>
      </Row>
      <Modal title="Add event" open={isOpen} onCancel={() => setIsOpen(false)} footer={null}>
        <EventForm
          guests={guests}
          onSubmit={handleCreateEvent}
          isLoading={isLoading}
          error={error}
          currentUsername={user?.username}
        />
      </Modal>
    </Layout>
  );
};

export default Event;
