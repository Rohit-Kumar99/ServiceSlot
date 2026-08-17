import { Link } from 'react-router-dom';
import { Calendar, Monitor, Wrench, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks';
import { appointmentsApi, queueApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import AppointmentCard from '../../components/AppointmentCard';
import Button from '../../components/ui/Button';
import StatCard from '../../components/ui/StatCard';

export default function CustomerDashboard() {
  const { user } = useAuth();

  const { data: appointments, loading, error, refetch } = useFetch(async () => {
    const res = await appointmentsApi.getAll({ limit: 5 });
    return res.data.data;
  }, []);

  const { data: queuePosition } = useFetch(async () => {
    try {
      const res = await queueApi.getMyPosition();
      return res.data.data;
    } catch {
      return null;
    }
  }, []);

  const upcoming = appointments?.filter((a) =>
    ['booked', 'confirmed', 'arrived'].includes(a.status)
  );

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text">Welcome, {user?.name}</h1>
        <p className="text-muted">Manage your devices and appointments</p>
      </div>

      {queuePosition && (
        <div className="rounded-lg border border-primary-200 bg-primary-50 p-6">
          <div className="flex items-center gap-4">
            <Clock className="h-8 w-8 text-primary-600" />
            <div>
              <p className="font-medium text-text">
                Queue Position: #{queuePosition.queueNumber}
              </p>
              <p className="text-sm text-muted">
                {queuePosition.position} ahead of you
                {queuePosition.nowServing && ` · Now serving: ${queuePosition.nowServing}`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming" value={upcoming?.length || 0} icon={Calendar} color="blue" />
        <Link to="/devices">
          <StatCard label="My Devices" value="View" icon={Monitor} color="purple" />
        </Link>
        <Link to="/book">
          <StatCard label="Book Service" value="New" icon={Wrench} color="green" />
        </Link>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">Recent Appointments</h2>
          <Link to="/appointments">
            <Button variant="secondary" size="sm">
              View All
            </Button>
          </Link>
        </div>
        {appointments?.length ? (
          <div className="space-y-3">
            {appointments.slice(0, 3).map((appt) => (
              <AppointmentCard key={appt._id} appointment={appt} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-white p-8 text-center">
            <p className="text-muted">No appointments yet.</p>
            <Link to="/book" className="mt-4 inline-block">
              <Button>Book Your First Appointment</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
