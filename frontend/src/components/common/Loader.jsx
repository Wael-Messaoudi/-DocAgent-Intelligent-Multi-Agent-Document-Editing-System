export default function Loader({ label }) {
  return (
    <span className="loader" role="status">
      <span className="spinner" />
      {label && <span>{label}</span>}
    </span>
  );
}
