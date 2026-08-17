import { useState } from 'react';
import { useFetch } from '../../hooks';
import { techniciansApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { APPOINTMENT_STATUS, formatTime } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';
import { appointmentsApi } from '../../api';

export default function TechnicianSchedulePage() {
  const { user } = useAuth();
  const [notesModal, setNotesModal] = useState(null);
  const [notes, setNotes] = useState('');

  const { data: techProfile } = useFetch(async () => {
    const res = await techniciansApi.getMyProfile();
    return res.data.data;
  }, []);

  const { data: schedule, loading, error, refetch } = useFetch(async () => {
    const res = await techniciansApi.getMySchedule();
    return res.data.data;
  }, []);

  const handleStart = async (id) => {
    try {
      await appointmentsApi.updateStatus(id, 'in_service');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleComplete = async (id) => {
    try {
      await appointmentsApi.updateStatus(id, 'completed');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleSaveNotes = async () => {
    try {
      await appointmentsApi.addNotes(notesModal, notes);
      setNotesModal(null);
      setNotes('');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const current = schedule?.find((a) => a.status === 'in_service');
  const upcoming = schedule?.filter((a) => ['booked', 'confirmed', 'arrived'].includes(a.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Schedule</h1>
        <p className="text-muted">
          {techProfile?.specialization && `${techProfile.specialization} · `}
          Welcome, {user?.name}
        </p>
      </div>

      {current && (
        <div className="rounded-lg border-2 border-purple-300 bg-purple-50 p-6">
          <p className="text-sm font-medium text-purple-700">Current Job</p>
          <h2 className="mt-1 text-xl font-bold text-text">{current.service?.name}</h2>
          <p className="text-text">{current.customer?.name}</p>
          <p className="text-sm text-muted">
            {current.device?.brand} {current.device?.model} · {formatTime(current.startAt)}
          </p>
          {current.notes && <p className="mt-2 text-sm text-muted">Notes: {current.notes}</p>}
          <div className="mt-4 flex gap-2">
            <Button variant="success" onClick={() => handleComplete(current._id)}>
              Complete Service
            </Button>
            <Button variant="secondary" onClick={() => { setNotesModal(current._id); setNotes(current.serviceNotes || ''); }}>
              Add Notes
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-border bg-white">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-semibold text-text">Today's Appointments</h2>
        </div>
        {!schedule?.length ? (
          <EmptyState title="No appointments today" description="Your schedule is clear." />
        ) : (
          <div className="divide-y divide-border">
            {schedule.map((appt) => (
              <div key={appt._id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text">{formatTime(appt.startAt)}</span>
                    <StatusBadge status={appt.status} statusMap={APPOINTMENT_STATUS} />
                  </div>
                  <p className="text-text">{appt.customer?.name} — {appt.service?.name}</p>
                  <p className="text-sm text-muted">{appt.device?.brand} {appt.device?.model}</p>
                  {appt.serviceNotes && <p className="mt-1 text-sm text-muted">Notes: {appt.serviceNotes}</p>}
                </div>
                <div className="flex gap-2">
                  {appt.status === 'arrived' && (
                    <Button size="sm" onClick={() => handleStart(appt._id)}>Start Service</Button>
                  )}
                  {appt.status === 'in_service' && (
                    <Button size="sm" variant="success" onClick={() => handleComplete(appt._id)}>Complete</Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => { setNotesModal(appt._id); setNotes(appt.serviceNotes || ''); }}>
                    Notes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {notesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40" onClick={() => setNotesModal(null)} />
          <div className="relative w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 className="font-semibold text-text">Service Notes</h3>
            <textarea
              className="mt-3 w-full rounded-md border border-border p-3 text-sm"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add service notes..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setNotesModal(null)}>Cancel</Button>
              <Button onClick={handleSaveNotes}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
