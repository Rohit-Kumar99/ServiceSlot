import { AlertCircle } from 'lucide-react';
import Button from './Button';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-8 text-center">
      <AlertCircle className="mb-3 h-10 w-10 text-red-500" />
      <p className="mb-4 text-sm text-red-700">{message || 'Something went wrong'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-white p-12 text-center">
      <h3 className="mb-2 text-lg font-medium text-text">{title}</h3>
      <p className="mb-4 text-sm text-muted">{description}</p>
      {action}
    </div>
  );
}
