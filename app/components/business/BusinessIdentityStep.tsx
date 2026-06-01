import { TextField } from "@/components/ui/TextField";

type BusinessIdentityStepProps = {
  disabled?: boolean;
  logoUrl: string | null;
  name: string;
  onChange: (values: { logoUrl?: string | null; name?: string }) => void;
  onUploadLogo: (file: File) => void | Promise<void>;
};

export function BusinessIdentityStep({
  disabled = false,
  logoUrl,
  name,
  onChange,
  onUploadLogo,
}: BusinessIdentityStepProps) {
  return (
    <div className="grid gap-5">
      <TextField
        disabled={disabled}
        label="Nombre del negocio"
        onChange={(event) => onChange({ name: event.target.value })}
        required
        value={name}
      />
      <label className="grid gap-1 text-sm font-medium text-slate-800">
        Logo
        <input
          accept="image/*"
          className="rounded-md border border-slate-300 bg-white px-3 py-2"
          disabled={disabled}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void onUploadLogo(file);
            }
          }}
          type="file"
        />
      </label>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="Logo del negocio" className="h-24 w-24 rounded-2xl object-cover" src={logoUrl} />
      ) : null}
    </div>
  );
}
