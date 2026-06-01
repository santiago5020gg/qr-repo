type ErrorStateProps = {
  message?: string;
};

export function ErrorState({
  message = "No se pudo completar la solicitud.",
}: ErrorStateProps) {
  return (
    <p className="text-sm text-red-700" role="alert">
      {message}
    </p>
  );
}
