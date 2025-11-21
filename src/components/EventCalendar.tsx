import { type FC } from 'react';

import { Calendar, Checkbox, Tooltip } from 'antd';
import cn from 'classnames';
import type { Dayjs } from 'dayjs';

import { YYYY_MM_DD } from '../constants/date';
import type { IEvent } from '../models/IEvent';

interface EventCalendarProps {
  events: IEvent[];
  onToggleCompleted: (eventId: string) => void;
  currentUsername?: string;
}

const EventCalendar: FC<EventCalendarProps> = ({ events, onToggleCompleted, currentUsername }) => {
  const dateCellRender = (date: Dayjs) => {
    const formattedDate = date.format(YYYY_MM_DD);
    const currentDayEvents = events.filter((event) => event.date === formattedDate);

    return (
      <div>
        {currentDayEvents.map((event) => {
          const isCurrentUser = event.guest === currentUsername;

          return (
            <div key={event.id} className="eventRow">
              <Checkbox checked={event.completed} onChange={() => onToggleCompleted(event.id)} />
              <Tooltip title={`${event.guest}: ${event.description}`}>
                <span
                  className={
                    event.completed
                      ? 'eventDescription eventDescription--completed'
                      : 'eventDescription'
                  }
                >
                  <span className={cn('eventGuest', isCurrentUser && 'eventGuest--me')}>
                    {isCurrentUser ? 'me' : event.guest}:
                  </span>
                  <span className="eventText">{event.description}</span>
                </span>
              </Tooltip>
            </div>
          );
        })}
      </div>
    );
  };
  return <Calendar cellRender={dateCellRender} />;
};

export default EventCalendar;
