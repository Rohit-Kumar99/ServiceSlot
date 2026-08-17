import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch, useDebouncedSearch } from '../../hooks';
import { appointmentsApi, techniciansApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/Badge';
import { APPOINTMENT_STATUS, formatDate, formatTime, toDateInputValue } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

export default function StaffAppointmentsPage() {
  const { user } = useAuth();
  const [date, setDate] = useState(toDateInputValue());
  const [status, setStatus] = useState('');
  const [technician, setTechnician] = useState('');

  const { data: technicians } = useFetch(async () => {
    const res = await techniciansApi.getAll({ activeOnly: 'true' });
    return res.data.data;
  }, []);

  const { data: appointments, loading, error, refetch } = useFetch(async () => {
    const params = { date, limit: 100 };
    if (status) params.status = status;
    if (technician) params.technician = technician;
    const res = await appointmentsApi.getAll(params);
    return res.data.data;
  }, [date, status, technician]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await appointmentsApi.updateStatus(id, newStatus);
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const isStaff = [ROLES.RECEPTIONIST, ROLES.ADMIN].includes(user?.role);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Appointments</h1>
        <p className="text-muted">View and manage appointments</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-auto">
          <option value="">All Statuses</option>
          {Object.keys(APPOINTMENT_STATUS).map((s) => (
            <option key={s} value={s}>
              {APPOINTMENT_STATUS[s].label}
            </option>
          ))}
        </Select>
        {isStaff && (
          <Select value={technician} onChange={(e) => setTechnician(e.target.value)} className="w-auto">
            <option value="">All Technicians</option>
            {technicians?.map((t) => (
              <option key={t._id} value={t._id}>
                {t.user.name}
              </option>
            ))}
          </Select>
        )}
      </div>

      {!appointments?.length ? (
        <EmptyState title="No appointments found" description="No appointments match your filters." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted">Time</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Customer</th>
                <th className="px-4 py-3 text-left font-medium text-muted hidden md:table-cell">Service</th>
                <th className="px-4 py-3 text-left font-medium text-muted hidden lg:table-cell">Technician</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Status</th>
                {isStaff && <th className="px-4 py-3 text-left font-medium text-muted">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {appointments.map((appt) => (
                <tr key={appt._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTime(appt.startAt)} – {formatTime(appt.endAt)}
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/customers/${appt.customer?._id}`} className="text-primary-600 hover:underline">
                      {appt.customer?.name}
                    </Link>
                    <p className="text-xs text-muted md:hidden">{appt.service?.name}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">{appt.service?.name}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">{appt.technician?.user?.name}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={appt.status} statusMap={APPOINTMENT_STATUS} />
                  </td>
                  {isStaff && (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {appt.status === 'booked' && (
                          <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(appt._id, 'confirmed')}>
                            Confirm
                          </Button>
                        )}
                        {appt.status === 'confirmed' && (
                          <Button size="sm" variant="secondary" onClick={() => handleStatusUpdate(appt._id, 'no_show')}>
                            No Show
                          </Button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
