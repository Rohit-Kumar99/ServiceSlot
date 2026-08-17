import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useFetch } from '../../hooks';
import { techniciansApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { DAYS_OF_WEEK } from '../../utils/constants';
import { getErrorMessage } from '../../api/client';

const DAY_LABELS = {
  sunday: 'Sunday', monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
  thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday',
};

export default function AdminSchedulePage() {
  const { id } = useParams();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);

  const { data, loading: fetchLoading, error, refetch } = useFetch(async () => {
    const res = await techniciansApi.getSchedule(id);
    const existing = res.data.data || [];
    const full = DAYS_OF_WEEK.map((day) => {
      const entry = existing.find((s) => s.dayOfWeek === day);
      return entry || {
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '17:00',
        isWorking: day !== 'sunday',
      };
    });
    setSchedule(full);
    return full;
  }, [id]);

  const handleSave = async () => {
    setLoading(true);
    try {
      await techniciansApi.updateSchedule(id, schedule);
      alert('Schedule updated');
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const updateDay = (dayOfWeek, field, value) => {
    setSchedule((prev) =>
      prev.map((s) => (s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s))
    );
  };

  if (fetchLoading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/technicians" className="text-sm text-primary-600 hover:underline">
          ← Back to Technicians
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-text">Working Schedule</h1>
      </div>

      <div className="rounded-lg border border-border bg-white">
        <div className="divide-y divide-border">
          {DAYS_OF_WEEK.map((day) => {
            const entry = schedule.find((s) => s.dayOfWeek === day) || {
              dayOfWeek: day, startTime: '09:00', endTime: '17:00', isWorking: day !== 'sunday',
            };
            return (
              <div key={day} className="flex flex-wrap items-center gap-4 px-6 py-4">
                <label className="flex w-32 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={entry.isWorking}
                    onChange={(e) => updateDay(day, 'isWorking', e.target.checked)}
                  />
                  <span className="font-medium text-text">{DAY_LABELS[day]}</span>
                </label>
                {entry.isWorking ? (
                  <>
                    <Input type="time" value={entry.startTime} onChange={(e) => updateDay(day, 'startTime', e.target.value)} className="w-auto" />
                    <span className="text-muted">to</span>
                    <Input type="time" value={entry.endTime} onChange={(e) => updateDay(day, 'endTime', e.target.value)} className="w-auto" />
                  </>
                ) : (
                  <span className="text-sm text-muted">Off</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Button onClick={handleSave} loading={loading}>Save Schedule</Button>
    </div>
  );
}
