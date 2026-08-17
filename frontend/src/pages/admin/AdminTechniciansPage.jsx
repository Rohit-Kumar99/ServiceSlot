import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks';
import { techniciansApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { getErrorMessage } from '../../api/client';

export default function AdminTechniciansPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: 'Demo123!', phone: '', specialization: '' });
  const [loading, setLoading] = useState(false);

  const { data: technicians, loading: fetchLoading, error, refetch } = useFetch(async () => {
    const res = await techniciansApi.getAll();
    return res.data.data;
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await techniciansApi.create(form);
      setModalOpen(false);
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Technicians</h1>
          <p className="text-muted">Manage technician profiles and schedules</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>Add Technician</Button>
      </div>

      {!technicians?.length ? (
        <EmptyState title="No technicians" description="Add your first technician." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technicians.map((tech) => (
            <div key={tech._id} className="rounded-lg border border-border bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-text">{tech.user.name}</h3>
                  <p className="text-sm text-muted">{tech.specialization}</p>
                  <p className="mt-1 text-xs text-muted">{tech.user.email}</p>
                </div>
                <Badge color={tech.isActive ? 'green' : 'gray'}>{tech.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
              <Link to={`/admin/technicians/${tech._id}/schedule`}>
                <Button size="sm" variant="secondary" className="mt-4 w-full">
                  Manage Schedule
                </Button>
              </Link>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Technician">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Specialization" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
