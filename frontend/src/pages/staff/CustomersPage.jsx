import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch, useDebouncedSearch } from '../../hooks';
import { customersApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { getErrorMessage } from '../../api/client';

export default function CustomersPage() {
  const { search, setSearch, debouncedSearch } = useDebouncedSearch();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const { data, loading: fetchLoading, error, refetch } = useFetch(async () => {
    const res = await customersApi.getAll({ search: debouncedSearch });
    return res.data;
  }, [debouncedSearch]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await customersApi.create(form);
      setModalOpen(false);
      setForm({ name: '', email: '', phone: '' });
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading && !data) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const customers = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Customers</h1>
          <p className="text-muted">Search and manage customers</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>Add Walk-in Customer</Button>
      </div>

      <Input
        placeholder="Search by name, email, or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {!customers.length ? (
        <EmptyState title="No customers found" description="No customers match your search." />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-muted">Name</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Email</th>
                <th className="px-4 py-3 text-left font-medium text-muted hidden sm:table-cell">Phone</th>
                <th className="px-4 py-3 text-left font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-text">{c.name}</td>
                  <td className="px-4 py-3 text-muted">{c.email}</td>
                  <td className="px-4 py-3 text-muted hidden sm:table-cell">{c.phone || '—'}</td>
                  <td className="px-4 py-3">
                    <Link to={`/customers/${c._id}`} className="text-primary-600 hover:underline">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Walk-in Customer">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
