import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFetch } from '../../hooks';
import { servicesApi, devicesApi, availabilityApi, appointmentsApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import TimeSlotGrid from '../../components/TimeSlotGrid';
import { toDateInputValue } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';

export default function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [serviceId, setServiceId] = useState(searchParams.get('service') || '');
  const [deviceId, setDeviceId] = useState('');
  const [date, setDate] = useState(toDateInputValue());
  const [selectedTech, setSelectedTech] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conflictError, setConflictError] = useState('');

  const { data: services } = useFetch(async () => {
    const res = await servicesApi.getAll({ activeOnly: 'true' });
    return res.data.data;
  }, []);

  const { data: devices } = useFetch(async () => {
    const res = await devicesApi.getAll();
    return res.data.data;
  }, []);

  const {
    data: availability,
    loading: availLoading,
    refetch: refetchAvailability,
  } = useFetch(async () => {
    if (!serviceId || !date) return [];
    const res = await availabilityApi.get({ date, serviceId });
    return res.data.data;
  }, [serviceId, date]);

  useEffect(() => {
    setSelectedTech(null);
    setSelectedSlot(null);
  }, [serviceId, date]);

  const selectedService = services?.find((s) => s._id === serviceId);

  const handleBook = async () => {
    if (!serviceId || !deviceId || !selectedTech || !selectedSlot) {
      setError('Please complete all selections');
      return;
    }

    setLoading(true);
    setError('');
    setConflictError('');

    try {
      await appointmentsApi.create({
        device: deviceId,
        service: serviceId,
        technician: selectedTech._id,
        startAt: selectedSlot.startAt,
        endAt: selectedSlot.endAt,
        notes,
        source: 'online',
      });
      navigate('/appointments');
    } catch (err) {
      const msg = getErrorMessage(err);
      if (err.response?.status === 409) {
        setConflictError('That slot was just booked. Please select another available time.');
        refetchAvailability();
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Book Appointment</h1>
        <p className="text-muted">Select service, device, date, and available time slot</p>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-white p-6">
        <Select
          label="Service"
          value={serviceId}
          onChange={(e) => setServiceId(e.target.value)}
        >
          <option value="">Select a service</option>
          {services?.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} ({s.durationMinutes} min)
            </option>
          ))}
        </Select>

        <Select label="Device" value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
          <option value="">Select your device</option>
          {devices?.map((d) => (
            <option key={d._id} value={d._id}>
              {d.brand} {d.model} ({d.type})
            </option>
          ))}
        </Select>

        {!devices?.length && (
          <EmptyState
            title="No devices registered"
            description="Add a device before booking."
            action={
              <Button size="sm" onClick={() => navigate('/devices')}>
                Add Device
              </Button>
            }
          />
        )}

        <Input
          label="Date"
          type="date"
          value={date}
          min={toDateInputValue()}
          onChange={(e) => setDate(e.target.value)}
        />

        {serviceId && date && (
          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Available Technicians & Slots
            </label>
            {availLoading ? (
              <PageLoader />
            ) : !availability?.length ? (
              <p className="text-sm text-muted">No technicians available for the selected date.</p>
            ) : (
              <div className="space-y-4">
                {availability.map((item) => (
                  <div key={item.technician._id} className="rounded-md border border-border p-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTech(item.technician);
                        setSelectedSlot(null);
                      }}
                      className={`mb-3 text-left font-medium ${
                        selectedTech?._id === item.technician._id
                          ? 'text-primary-700'
                          : 'text-text'
                      }`}
                    >
                      {item.technician.name}
                      {item.technician.specialization && (
                        <span className="ml-2 text-sm font-normal text-muted">
                          — {item.technician.specialization}
                        </span>
                      )}
                    </button>
                    {selectedTech?._id === item.technician._id && (
                      <TimeSlotGrid
                        slots={item.slots}
                        selected={selectedSlot}
                        onSelect={setSelectedSlot}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Describe the issue..."
        />

        {conflictError && (
          <div className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">{conflictError}</div>
        )}
        {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {selectedService && selectedSlot && (
          <div className="rounded-md bg-gray-50 p-4 text-sm">
            <p className="font-medium text-text">Booking Summary</p>
            <p className="mt-1 text-muted">Service: {selectedService.name}</p>
            <p className="text-muted">
              Time: {selectedSlot.startTime} – {selectedSlot.endTime} ({selectedService.durationMinutes} min)
            </p>
            <p className="text-muted">Technician: {selectedTech?.name}</p>
          </div>
        )}

        <Button
          onClick={handleBook}
          loading={loading}
          disabled={!serviceId || !deviceId || !selectedSlot}
          className="w-full"
        >
          Confirm Appointment
        </Button>
      </div>
    </div>
  );
}
