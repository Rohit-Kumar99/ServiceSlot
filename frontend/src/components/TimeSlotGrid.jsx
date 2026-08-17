export default function TimeSlotGrid({ slots, selected, onSelect }) {
  if (!slots?.length) {
    return <p className="text-sm text-muted">No slots available for this date.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {slots.map((slot) => {
        const isSelected =
          selected?.startAt === slot.startAt && selected?.endAt === slot.endAt;
        const isAvailable = slot.available;

        return (
          <button
            key={slot.startAt}
            type="button"
            disabled={!isAvailable}
            onClick={() => isAvailable && onSelect(slot)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors ${
              !isAvailable
                ? 'cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400 line-through'
                : isSelected
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-border bg-white text-text hover:border-primary-500 hover:bg-primary-50'
            }`}
          >
            {slot.startTime} – {slot.endTime}
          </button>
        );
      })}
    </div>
  );
}
