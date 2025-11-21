import { type FC } from 'react';

import { Button, DatePicker, Form, Input, Row, Select } from 'antd';
import type { Dayjs } from 'dayjs';

import { YYYY_MM_DD } from '../constants/date';
import type { IEvent, NewEventPayload } from '../models/IEvent';
import type { IUser } from '../models/IUser';
import { rules } from '../utils/rules';

interface EventFormProps {
  guests: IUser[];
  onSubmit: (event: NewEventPayload) => void;
  isLoading: boolean;
  error?: string | null;
  currentUsername?: string;
}

interface EventFormFields {
  description: string;
  date: Dayjs;
  guest: string;
}

const EventForm: FC<EventFormProps> = ({
  guests,
  onSubmit,
  isLoading,
  error = '',
  currentUsername,
}) => {
  const [form] = Form.useForm<EventFormFields>();

  const handleSubmit = (values: EventFormFields) => {
    if (!currentUsername) return;
    const event: IEvent = {
      author: currentUsername,
      guest: values.guest,
      description: values.description,
      date: values.date.format(YYYY_MM_DD),
      completed: false,
      id: '',
    };

    onSubmit(event);
    form.resetFields();
  };

  return (
    <Form form={form} onFinish={handleSubmit}>
      {error && <div>{error}</div>}

      <Form.Item label="Event description" name="description" rules={[rules.required()]}>
        <Input />
      </Form.Item>

      <Form.Item
        label="Event date"
        name="date"
        rules={[rules.required(), rules.isDateAfter('You cannot create an event in the past!')]}
      >
        <DatePicker />
      </Form.Item>

      <Form.Item label="Select guest" name="guest" rules={[rules.required()]}>
        <Select>
          {guests.map((guest) => (
            <Select.Option key={guest.username} value={guest.username}>
              {guest.username}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>

      <Row justify="end">
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading}>
            Create
          </Button>
        </Form.Item>
      </Row>
    </Form>
  );
};

export default EventForm;
