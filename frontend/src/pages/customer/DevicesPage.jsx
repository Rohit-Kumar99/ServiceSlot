import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFetch } from '../../hooks';
import { devicesApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { getErrorMessage } from '../../api/client';

const schema = z.object({
  type: z.string().min(1, 'Type is required'),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  serialNumber: z.string().optional(),
  notes: z.string().optional(),
});

export default function DevicesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const { data: devices, loading: fetchLoading, error, refetch } = useFetch(async () => {
    const res = await devicesApi.getAll();
    return res.data.data;
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    setFormError('');
    try {
      await devicesApi.create(data);
      reset();
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this device?')) return;
    try {
      await devicesApi.delete(id);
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
          <h1 className="text-2xl font-bold text-text">My Devices</h1>
          <p className="text-muted">Manage your registered devices</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>Add Device</Button>
      </div>

      {!devices?.length ? (
        <EmptyState
          title="No devices registered"
          description="Add your laptop or computer to book services."
          action={<Button onClick={() => setModalOpen(true)}>Add Device</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {devices.map((device) => (
            <div key={device._id} className="rounded-lg border border-border bg-white p-5">
              <h3 className="font-medium text-text">
                {device.brand} {device.model}
              </h3>
              <p className="text-sm text-muted">{device.type}</p>
              {device.serialNumber && (
                <p className="mt-1 text-xs text-muted">S/N: {device.serialNumber}</p>
              )}
              {device.notes && <p className="mt-2 text-sm text-muted">{device.notes}</p>}
              <Button
                size="sm"
                variant="ghost"
                className="mt-3 text-red-600"
                onClick={() => handleDelete(device._id)}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Device">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Device Type" placeholder="Laptop" error={errors.type?.message} {...register('type')} />
          <Input label="Brand" placeholder="Dell" error={errors.brand?.message} {...register('brand')} />
          <Input label="Model" placeholder="Inspiron 15" error={errors.model?.message} {...register('model')} />
          <Input label="Serial Number" error={errors.serialNumber?.message} {...register('serialNumber')} />
          <Input label="Notes" error={errors.notes?.message} {...register('notes')} />
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Add Device
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
