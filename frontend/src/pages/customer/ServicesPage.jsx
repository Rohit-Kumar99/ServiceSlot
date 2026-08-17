import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { useFetch } from '../../hooks';
import { servicesApi } from '../../api';
import { PageLoader } from '../../components/ui/LoadingSkeleton';
import ErrorState, { EmptyState } from '../../components/ui/ErrorState';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

export default function ServicesPage() {
  const { data: services, loading, error, refetch } = useFetch(async () => {
    const res = await servicesApi.getAll({ activeOnly: 'true' });
    return res.data.data;
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const grouped = services?.reduce((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Our Services</h1>
        <p className="text-muted">Select a service to book an appointment</p>
      </div>

      {!services?.length ? (
        <EmptyState title="No services available" description="Check back later." />
      ) : (
        Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h2 className="mb-3 text-lg font-semibold text-text">{category}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((service) => (
                <div
                  key={service._id}
                  className="rounded-lg border border-border bg-white p-5"
                >
                  <h3 className="font-medium text-text">{service.name}</h3>
                  <p className="mt-1 text-sm text-muted">{service.description}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Badge color="blue">
                      <Clock size={12} className="mr-1 inline" />
                      {service.durationMinutes} min
                    </Badge>
                    {service.estimatedPrice && (
                      <Badge color="gray">~Rs. {service.estimatedPrice.toLocaleString()}</Badge>
                    )}
                  </div>
                  <Link to={`/book?service=${service._id}`} className="mt-4 block">
                    <Button size="sm" className="w-full">
                      Book Now
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
