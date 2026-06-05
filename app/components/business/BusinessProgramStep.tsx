import { CountryCodeSelect } from "@/components/ui/CountryCodeSelect";
import { TextField } from "@/components/ui/TextField";

import type { BusinessSettingsValues } from "@/components/business/BusinessSettingsForm";

type BusinessProgramStepProps = {
  disabled?: boolean;
  instagramError?: string | null;
  onChange: (values: Partial<BusinessSettingsValues>) => void;
  values: BusinessSettingsValues;
};

export function BusinessProgramStep({
  disabled = false,
  instagramError,
  onChange,
  values,
}: BusinessProgramStepProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        disabled={disabled}
        label="Color principal"
        onChange={(event) => onChange({ primaryColor: event.target.value })}
        type="color"
        value={values.primaryColor}
      />
      <TextField
        disabled={disabled}
        label="Correo de contacto"
        onChange={(event) => onChange({ contactEmail: event.target.value })}
        type="email"
        value={values.contactEmail}
      />
      <CountryCodeSelect
        disabled={disabled}
        label="Código de país"
        onChange={(event) => onChange({ phoneCountryCode: event.target.value })}
        value={values.phoneCountryCode}
      />
      <TextField
        disabled={disabled}
        label="Teléfono"
        onChange={(event) => onChange({ phoneNumber: event.target.value })}
        value={values.phoneNumber}
      />
      <TextField
        disabled={disabled}
        error={instagramError ?? undefined}
        label="Instagram"
        onChange={(event) => onChange({ instagram: event.target.value })}
        value={values.instagram}
      />
      <TextField
        disabled={disabled}
        label="Sellos requeridos"
        max={20}
        min={2}
        onChange={(event) => onChange({ requiredStamps: Number(event.target.value) })}
        type="number"
        value={values.requiredStamps}
      />
      <TextField
        className="sm:col-span-2"
        disabled={disabled}
        label="Premio"
        onChange={(event) => onChange({ rewardText: event.target.value })}
        value={values.rewardText}
      />
      <TextField
        className="sm:col-span-2"
        disabled={disabled}
        label="Dirección"
        onChange={(event) => onChange({ address: event.target.value })}
        value={values.address}
      />
    </div>
  );
}
