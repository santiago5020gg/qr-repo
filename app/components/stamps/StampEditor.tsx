import { useState } from "react";

type StampEditorProps = {
  currentStamps: number;
  error?: string | null;
  loading?: boolean;
  onAdd: () => void;
  onRemove: () => void;
  requiredStamps: number;
};

export function StampEditor({
  currentStamps,
  error,
  loading,
  onAdd,
  onRemove,
  requiredStamps,
}: StampEditorProps) {
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);

  const confirmRemoval = () => {
    setConfirmingRemoval(false);
    onRemove();
  };

  return (
    <div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: requiredStamps }, (_, index) => {
          const stampNumber = index + 1;
          const earned = stampNumber <= currentStamps;
          return (
            <button
              aria-label={earned ? `Quitar sello ${stampNumber}` : `Agregar sello ${stampNumber}`}
              className={`aspect-square rounded-full border-2 font-black ${
                earned ? "border-indigo-600 bg-indigo-600 text-white" : "border-indigo-300 text-indigo-700"
              }`}
              disabled={loading}
              key={stampNumber}
              onClick={() => earned ? setConfirmingRemoval(true) : onAdd()}
              type="button"
            >
              {stampNumber}
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      {confirmingRemoval ? (
        <div
          aria-label="Confirmar eliminación"
          aria-modal="true"
          className="fixed inset-0 grid place-items-center bg-slate-950/50 p-5"
          role="dialog"
        >
          <div className="max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-black">Confirmar eliminación</h3>
            <p className="mt-2 text-sm text-slate-600">¿Quieres retirar un sello activo?</p>
            <div className="mt-5 flex gap-3">
              <button className="rounded-xl border border-slate-300 px-4 py-2" onClick={() => setConfirmingRemoval(false)} type="button">
                Cancelar
              </button>
              <button className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white" onClick={confirmRemoval} type="button">
                Quitar sello
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
