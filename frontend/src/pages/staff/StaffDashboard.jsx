import { Link } from 'react-router-dom';
import { Calendar, Users, Clock, CheckCircle, AlertTriangle, Wrench } from 'lucide-react';
import { useFetch } from '../../hooks';
import { appointmentsApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import StatCard from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/Badge';
import { APPOINTMENT_STATUS, formatTime } from '../../utils/constants';

export default function StaffDashboard() {
  const { data, loading, error, refetch } = useFetch(async () => {
    const res = await appointmentsApi.getDashboard();
    return res.data.data;
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const { stats, appointments } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text">Operations Dashboard</h1>
        <p className="text-muted">Today's service center overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Today's Appointments" value={stats.todayAppointments} icon={Calendar} color="blue" />
        <StatCard label="Waiting in Queue" value={stats.waitingQueue} icon={Clock} color="amber" />
        <StatCard label="In Service" value={stats.inService} icon={Wrench} color="purple" />
        <StatCard label="Completed Today" value={stats.completedToday} icon={CheckCircle} color="green" />
        <StatCard label="No Shows" value={stats.noShows} icon={AlertTriangle} color="red" />
        <StatCard label="Active Technicians" value={stats.availableTechnicians} icon={Users} color="blue" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-semibold text-text">Today's Timeline</h2>
            <Link to="/appointments" className="text-sm text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-border">
            {appointments?.length ? (
              appointments.map((appt) => (
                <div key={appt._id} className="flex items-center gap-4 px-6 py-3">
                  <div className="w-24 shrink-0 text-sm font-medium text-text">
                    {formatTime(appt.startAt)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text">
                      {appt.customer?.name} — {appt.service?.name}
                    </p>
                    <p className="text-xs text-muted">
                      {appt.technician?.user?.name} · {appt.device?.brand} {appt.device?.model}
                    </p>
                  </div>
                  <StatusBadge status={appt.status} statusMap={APPOINTMENT_STATUS} />
                </div>
              ))
            ) : (
              <p className="px-6 py-8 text-center text-sm text-muted">
                No appointments scheduled for today.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-semibold text-text">Quick Actions</h2>
          </div>
          <div className="grid gap-3 p-6 sm:grid-cols-2">
            <Link
              to="/queue"
              className="rounded-md border border-border p-4 text-center hover:bg-gray-50"
            >
              <ClipboardListIcon />
              <p className="mt-2 text-sm font-medium text-text">Manage Queue</p>
            </Link>
            <Link
              to="/customers"
              className="rounded-md border border-border p-4 text-center hover:bg-gray-50"
            >
              <Users className="mx-auto h-6 w-6 text-primary-600" />
              <p className="mt-2 text-sm font-medium text-text">Find Customer</p>
            </Link>
            <Link
              to="/appointments"
              className="rounded-md border border-border p-4 text-center hover:bg-gray-50"
            >
              <Calendar className="mx-auto h-6 w-6 text-primary-600" />
              <p className="mt-2 text-sm font-medium text-text">Appointments</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ClipboardListIcon() {
  return (
    <svg
      className="mx-auto h-6 w-6 text-primary-600"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
      />
    </svg>
  );
}
