export default function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}
