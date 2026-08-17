import { StatusBadge } from './ui/Badge';
import { QUEUE_STATUS } from '../utils/constants';
import { formatTime } from '../utils/constants';

export default function QueueItem({ entry, actions, highlight }) {
  const appt = entry.appointment;
  return (
    <div
      className={`rounded-lg border p-4 ${highlight ? 'border-primary-500 bg-primary-50' : 'border-border bg-white'}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-lg font-bold text-text">
            {entry.queueNumber}
          </div>
          <div>
            <p className="font-medium text-text">{appt?.customer?.name}</p>
            <p className="text-sm text-muted">
              {appt?.service?.name} · {appt?.device?.brand} {appt?.device?.model}
            </p>
            <p className="text-sm text-muted">
              Tech: {appt?.technician?.user?.name} · Checked in{' '}
              {formatTime(entry.checkedInAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={entry.status} statusMap={QUEUE_STATUS} />
          {actions}
        </div>
      </div>
    </div>
  );
}
