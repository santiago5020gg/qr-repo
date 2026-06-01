type LoadingStateProps = {
  message?: string;
};

export function LoadingState({ message = "Cargando..." }: LoadingStateProps) {
  return (
    <p aria-live="polite" className="text-sm text-slate-600" role="status">
      {message}
    </p>
  );
}
