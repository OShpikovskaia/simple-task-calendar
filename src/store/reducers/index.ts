import authReducer from './auth/authSlice';
import eventReducer from './event/eventSlice';

const rootReducer = {
  auth: authReducer,
  event: eventReducer,
};

export default rootReducer;
