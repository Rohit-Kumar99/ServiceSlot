import { useState } from 'react';
import { useFetch } from '../../hooks';
import { appointmentsApi, queueApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import AppointmentCard from '../../components/AppointmentCard';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import { getErrorMessage } from '../../api/client';

export default function AppointmentsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: appointments, loading, error, refetch } = useFetch(async () => {
    const params = statusFilter ? { status: statusFilter } : {};
    const res = await appointmentsApi.getAll(params);
    return res.data.data;
  }, [statusFilter]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentsApi.updateStatus(id, 'cancelled');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await queueApi.checkIn(id);
      refetch();
      alert('Checked in successfully! View your queue position on the dashboard.');
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleRescheduleRequest = async (id) => {
    const notes = prompt('Reason for reschedule request:');
    if (!notes) return;
    try {
      await appointmentsApi.reschedule(id, { notes });
      alert('Reschedule request submitted.');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">My Appointments</h1>
          <p className="text-muted">View and manage your appointments</p>
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-48"
        >
          <option value="">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="confirmed">Confirmed</option>
          <option value="arrived">Arrived</option>
          <option value="in_service">In Service</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </Select>
      </div>

      {!appointments?.length ? (
        <EmptyState
          title="No appointments found"
          description="Book a service to get started."
        />
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              actions={
                <>
                  {['booked', 'confirmed'].includes(appt.status) && (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => handleCheckIn(appt._id)}>
                        Check In
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRescheduleRequest(appt._id)}
                      >
                        Request Reschedule
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleCancel(appt._id)}>
                        Cancel
                      </Button>
                    </>
                  )}
                </>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
