import { useState } from "react";

import { getBrandTheme } from "@/lib/brandTheme";

type StampEditorProps = {
  currentStamps: number;
  error?: string | null;
  loading?: boolean;
  onAdd: () => void;
  onRemove: () => void;
  primaryColor?: string;
  requiredStamps: number;
};

export function StampEditor({
  currentStamps,
  error,
  loading,
  onAdd,
  onRemove,
  primaryColor,
  requiredStamps,
}: StampEditorProps) {
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);

  const confirmRemoval = () => {
    setConfirmingRemoval(false);
    onRemove();
  };
  const theme = getBrandTheme(primaryColor);

  return (
    <div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: requiredStamps }, (_, index) => {
          const stampNumber = index + 1;
          const earned = stampNumber <= currentStamps;
          return (
            <button
              aria-label={earned ? `Quitar sello ${stampNumber}` : `Agregar sello ${stampNumber}`}
              className="aspect-square rounded-full border-2 font-black transition disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
              key={stampNumber}
              onClick={() => earned ? setConfirmingRemoval(true) : onAdd()}
              style={{
                backgroundColor: earned ? theme.brandColor : "transparent",
                borderColor: theme.brandColor,
                color: earned ? "#FFFFFF" : theme.brandColor,
              }}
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
          aria-label="Confirmar eliminacion"
          aria-modal="true"
          className="fixed inset-0 grid place-items-center bg-slate-950/50 p-5"
          role="dialog"
        >
          <div className="max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-black">Confirmar eliminacion</h3>
            <p className="mt-2 text-sm text-slate-600">Quieres retirar un sello activo?</p>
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
