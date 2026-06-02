type QrScannerProps = {
  error?: string | null;
  loading?: boolean;
  onStart: () => void;
};

export function QrScanner({ error, loading, onStart }: QrScannerProps) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow">
      <h1 className="text-2xl font-black">Escanear QR de cliente</h1>
      <p className="mt-2 text-sm text-slate-600">La cámara se activa solo cuando la inicias.</p>
      <button
        className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white disabled:opacity-60"
        disabled={loading}
        onClick={onStart}
        type="button"
      >
        {loading ? "Iniciando cámara..." : "Iniciar cámara"}
      </button>
      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      <div className="mt-5 overflow-hidden rounded-2xl" id="customer-qr-reader" />
    </section>
  );
}
