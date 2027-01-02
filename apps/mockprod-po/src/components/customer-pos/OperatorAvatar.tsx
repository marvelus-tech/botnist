export function OperatorAvatar({ label }: { label: string }) {
  return (
    <span className="ui-avatar" aria-hidden>
      {label}
    </span>
  );
}