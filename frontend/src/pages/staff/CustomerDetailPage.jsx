import { useParams, Link } from 'react-router-dom';
import { useFetch } from '../../hooks';
import { customersApi, queueApi, appointmentsApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { APPOINTMENT_STATUS, formatDateTime } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';

export default function CustomerDetailPage() {
  const { id } = useParams();

  const { data, loading, error, refetch } = useFetch(async () => {
    const res = await customersApi.getById(id);
    return res.data.data;
  }, [id]);

  const handleCheckIn = async (appointmentId) => {
    try {
      await queueApi.checkIn(appointmentId);
      refetch();
      alert('Customer checked in and added to queue.');
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const { customer, devices, appointments } = data;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/customers" className="text-sm text-primary-600 hover:underline">
          ← Back to Customers
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text">{customer.name}</h1>
        <p className="text-muted">{customer.email} · {customer.phone || 'No phone'}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-white p-6">
          <h2 className="mb-4 font-semibold text-text">Devices</h2>
          {devices?.length ? (
            <div className="space-y-3">
              {devices.map((d) => (
                <div key={d._id} className="rounded-md border border-border p-3">
                  <p className="font-medium text-text">{d.brand} {d.model}</p>
                  <p className="text-sm text-muted">{d.type} {d.serialNumber && `· S/N: ${d.serialNumber}`}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No devices registered.</p>
          )}
        </div>

        <div className="rounded-lg border border-border bg-white p-6">
          <h2 className="mb-4 font-semibold text-text">Appointment History</h2>
          {appointments?.length ? (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt._id} className="rounded-md border border-border p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-text">{appt.service?.name}</p>
                    <StatusBadge status={appt.status} statusMap={APPOINTMENT_STATUS} />
                  </div>
                  <p className="text-sm text-muted">{formatDateTime(appt.startAt)}</p>
                  {['booked', 'confirmed'].includes(appt.status) && (
                    <Button size="sm" className="mt-2" onClick={() => handleCheckIn(appt._id)}>
                      Check In
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">No appointments.</p>
          )}
        </div>
      </div>
    </div>
  );
}
