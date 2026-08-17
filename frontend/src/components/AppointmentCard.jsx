import { StatusBadge } from './ui/Badge';
import { APPOINTMENT_STATUS } from '../utils/constants';
import { formatDate, formatTime } from '../utils/constants';

export default function AppointmentCard({ appointment, actions }) {
  return (
    <div className="rounded-lg border border-border bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-text">{appointment.service?.name}</h3>
            <StatusBadge status={appointment.status} statusMap={APPOINTMENT_STATUS} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {appointment.device?.brand} {appointment.device?.model}
          </p>
          <p className="mt-2 text-sm text-text">
            {formatDate(appointment.startAt)} · {formatTime(appointment.startAt)} –{' '}
            {formatTime(appointment.endAt)}
          </p>
          {appointment.technician?.user?.name && (
            <p className="mt-1 text-sm text-muted">
              Technician: {appointment.technician.user.name}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-col gap-2">{actions}</div>}
      </div>
    </div>
  );
}
