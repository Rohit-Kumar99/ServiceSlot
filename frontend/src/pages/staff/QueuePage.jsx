import { useFetch } from '../../hooks';
import { queueApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import QueueItem from '../../components/QueueItem';
import Button from '../../components/ui/Button';
import { getErrorMessage } from '../../api/client';

export default function QueuePage() {
  const { data: queue, loading, error, refetch } = useFetch(async () => {
    const res = await queueApi.get();
    return res.data.data;
  }, []);

  const handleCallNext = async () => {
    try {
      await queueApi.callNext();
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleAction = async (action, id) => {
    try {
      await queueApi[action](id);
      refetch();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const nowServing = queue?.find((e) => ['called', 'in_service'].includes(e.status));
  const waiting = queue?.filter((e) => e.status === 'waiting') || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">Service Queue</h1>
          <p className="text-muted">Manage customer queue for today</p>
        </div>
        <Button onClick={handleCallNext} size="lg">
          Call Next Customer
        </Button>
      </div>

      {nowServing && (
        <div className="rounded-lg border-2 border-primary-500 bg-primary-50 p-6">
          <p className="text-sm font-medium text-primary-700">Now Serving</p>
          <p className="mt-1 text-3xl font-bold text-primary-800">{nowServing.queueNumber}</p>
          <p className="mt-2 text-text">{nowServing.appointment?.customer?.name}</p>
          <p className="text-sm text-muted">{nowServing.appointment?.service?.name}</p>
          <div className="mt-4 flex gap-2">
            {nowServing.status === 'called' && (
              <Button size="sm" onClick={() => handleAction('start', nowServing._id)}>
                Start Service
              </Button>
            )}
            {nowServing.status === 'in_service' && (
              <Button size="sm" variant="success" onClick={() => handleAction('complete', nowServing._id)}>
                Complete
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => handleAction('recall', nowServing._id)}>
              Recall
            </Button>
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-4 text-lg font-semibold text-text">
          Waiting ({waiting.length})
        </h2>
        {!queue?.length ? (
          <EmptyState title="Queue is empty" description="No customers checked in today." />
        ) : (
          <div className="space-y-3">
            {queue.map((entry) => (
              <QueueItem
                key={entry._id}
                entry={entry}
                highlight={entry.status === 'called'}
                actions={
                  entry.status === 'waiting' && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAction('start', entry._id)}>
                        Start
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleAction('skip', entry._id)}>
                        Skip
                      </Button>
                    </div>
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
