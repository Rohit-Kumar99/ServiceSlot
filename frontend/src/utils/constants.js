export const ROLES = {
  CUSTOMER: 'customer',
  RECEPTIONIST: 'receptionist',
  TECHNICIAN: 'technician',
  ADMIN: 'admin',
};

export const APPOINTMENT_STATUS = {
  booked: { label: 'Booked', color: 'blue' },
  confirmed: { label: 'Confirmed', color: 'blue' },
  arrived: { label: 'Arrived', color: 'amber' },
  in_service: { label: 'In Service', color: 'purple' },
  completed: { label: 'Completed', color: 'green' },
  cancelled: { label: 'Cancelled', color: 'gray' },
  no_show: { label: 'No Show', color: 'red' },
};

export const QUEUE_STATUS = {
  waiting: { label: 'Waiting', color: 'amber' },
  called: { label: 'Called', color: 'blue' },
  in_service: { label: 'In Service', color: 'purple' },
  completed: { label: 'Completed', color: 'green' },
  skipped: { label: 'Skipped', color: 'gray' },
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDateTime = (date) => `${formatDate(date)} at ${formatTime(date)}`;

export const toDateInputValue = (date = new Date()) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

export const DAYS_OF_WEEK = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];
