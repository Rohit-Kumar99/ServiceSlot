import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFetch } from '../../hooks';
import {
  customersApi,
  devicesApi,
  servicesApi,
  techniciansApi,
  availabilityApi,
  appointmentsApi,
  queueApi,
} from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { toDateInputValue } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';

export default function WalkInPage() {
  const navigate = useNavigate();
  const [customerId, setCustomerId] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: customers } = useFetch(async () => {
    const res = await customersApi.getAll({ limit: 100 });
    return res.data.data;
  }, []);

  const { data: devices, refetch: refetchDevices } = useFetch(async () => {
    if (!customerId) return [];
    const res = await devicesApi.getAll({ customerId });
    return res.data.data;
  }, [customerId]);

  const { data: services } = useFetch(async () => {
    const res = await servicesApi.getAll({ activeOnly: 'true' });
    return res.data.data;
  }, []);

  const { data: availability, refetch: refetchAvailability } = useFetch(async () => {
    if (!serviceId) return [];
    const res = await availabilityApi.get({ date: toDateInputValue(), serviceId });
    return res.data.data;
  }, [serviceId]);

  const handleCreateWalkIn = async () => {
    if (!customerId || !deviceId || !serviceId || !technicianId || !selectedSlot) {
      alert('Please complete all fields');
      return;
    }

    setLoading(true);
    try {
      const { data } = await appointmentsApi.create({
        customer: customerId,
        device: deviceId,
        service: serviceId,
        technician: technicianId,
        startAt: selectedSlot.startAt,
        endAt: selectedSlot.endAt,
        source: 'walk_in',
      });

      await queueApi.checkIn(data.data._id);
      navigate('/queue');
    } catch (err) {
      alert(getErrorMessage(err));
      refetchAvailability();
    } finally {
      setLoading(false);
    }
  };

  const availableSlots = availability?.find((a) => a.technician._id === technicianId)?.slots?.filter((s) => s.available) || [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Walk-in Registration</h1>
        <p className="text-muted">Register a walk-in customer and add to queue</p>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6">
        <Select label="Customer" value={customerId} onChange={(e) => { setCustomerId(e.target.value); setDeviceId(''); }}>
          <option value="">Select customer</option>
          {customers?.map((c) => (
            <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
          ))}
        </Select>

        <Select label="Device" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} disabled={!customerId}>
          <option value="">Select device</option>
          {devices?.map((d) => (
            <option key={d._id} value={d._id}>{d.brand} {d.model}</option>
          ))}
        </Select>

        <Select label="Service" value={serviceId} onChange={(e) => { setServiceId(e.target.value); setTechnicianId(''); setSelectedSlot(null); }}>
          <option value="">Select service</option>
          {services?.map((s) => (
            <option key={s._id} value={s._id}>{s.name} ({s.durationMinutes} min)</option>
          ))}
        </Select>

        {serviceId && availability?.length > 0 && (
          <>
            <Select label="Technician" value={technicianId} onChange={(e) => { setTechnicianId(e.target.value); setSelectedSlot(null); }}>
              <option value="">Select technician</option>
              {availability.map((a) => (
                <option key={a.technician._id} value={a.technician._id}>
                  {a.technician.name} ({a.slots.filter((s) => s.available).length} slots)
                </option>
              ))}
            </Select>

            {technicianId && (
              <div>
                <label className="mb-2 block text-sm font-medium text-text">Available Slot Today</label>
                <div className="flex flex-wrap gap-2">
                  {availableSlots.length ? availableSlots.map((slot) => (
                    <button
                      key={slot.startAt}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-md border px-3 py-2 text-sm ${
                        selectedSlot?.startAt === slot.startAt
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : 'border-border hover:border-primary-500'
                      }`}
                    >
                      {slot.startTime} – {slot.endTime}
                    </button>
                  )) : (
                    <p className="text-sm text-muted">No available slots for this technician today.</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        <Button onClick={handleCreateWalkIn} loading={loading} disabled={!selectedSlot} className="w-full">
          Create Walk-in & Add to Queue
        </Button>
      </div>
    </div>
  );
}
