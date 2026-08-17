import { useState } from 'react';
import { useFetch } from '../../hooks';
import { servicesApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import { getErrorMessage } from '../../api/client';

export default function AdminServicesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', category: '', durationMinutes: 60, estimatedPrice: '',
  });
  const [loading, setLoading] = useState(false);

  const { data: services, loading: fetchLoading, error, refetch } = useFetch(async () => {
    const res = await servicesApi.getAll();
    return res.data.data;
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', category: '', durationMinutes: 60, estimatedPrice: '' });
    setModalOpen(true);
  };

  const openEdit = (service) => {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description || '',
      category: service.category,
      durationMinutes: service.durationMinutes,
      estimatedPrice: service.estimatedPrice || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        durationMinutes: Number(form.durationMinutes),
        estimatedPrice: form.estimatedPrice ? Number(form.estimatedPrice) : null,
      };
      if (editing) {
        await servicesApi.update(editing._id, payload);
      } else {
        await servicesApi.create(payload);
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (service) => {
    try {
      await servicesApi.update(service._id, { isActive: !service.isActive });
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (fetchLoading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Services</h1>
          <p className="text-muted">Manage service catalog and durations</p>
        </div>
        <Button onClick={openCreate}>Add Service</Button>
      </div>

      {!services?.length ? (
        <EmptyState title="No services" description="Add your first service." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted">Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Category</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Duration</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3 font-medium text-text">{s.name}</td>
                  <td className="px-4 py-3 text-muted">{s.category}</td>
                  <td className="px-4 py-3 text-muted">{s.durationMinutes} min</td>
                  <td className="px-4 py-3">
                    <Badge color={s.isActive ? 'green' : 'gray'}>{s.isActive ? 'Active' : 'Inactive'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>Edit</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(s)}>
                        {s.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service' : 'Add Service'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Duration (minutes, multiple of 30)" type="number" step="30" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} required />
          <Input label="Estimated Price (Rs.)" type="number" value={form.estimatedPrice} onChange={(e) => setForm({ ...form, estimatedPrice: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
