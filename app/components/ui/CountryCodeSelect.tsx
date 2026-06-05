import {
  useId,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type SelectHTMLAttributes,
} from "react";

export const PHONE_COUNTRY_OPTIONS = [
  {
    code: "+507",
    country: "Panamá",
    flagStyle: {
      background:
        "linear-gradient(#fff 0 0) 0 0 / 50% 50% no-repeat, linear-gradient(#d21034 0 0) 100% 0 / 50% 50% no-repeat, linear-gradient(#005293 0 0) 0 100% / 50% 50% no-repeat, linear-gradient(#fff 0 0) 100% 100% / 50% 50% no-repeat",
    },
  },
  {
    code: "+57",
    country: "Colombia",
    flagStyle: {
      background: "linear-gradient(to bottom, #fcd116 0 50%, #003893 50% 75%, #ce1126 75% 100%)",
    },
  },
  {
    code: "+52",
    country: "México",
    flagStyle: {
      background: "linear-gradient(to right, #006847 0 33.33%, #fff 33.33% 66.66%, #ce1126 66.66%)",
    },
  },
  {
    code: "+1",
    country: "Estados Unidos",
    flagStyle: {
      background:
        "linear-gradient(#3b3b6d 0 0) 0 0 / 45% 54% no-repeat, repeating-linear-gradient(to bottom, #b22234 0 7.7%, #fff 7.7% 15.4%)",
    },
  },
] as const;

type CountryCodeSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string;
};

const flagBaseStyle: CSSProperties = {
  border: "1px solid rgb(203 213 225)",
  borderRadius: "0.2rem",
  boxShadow: "0 1px 2px rgb(15 23 42 / 0.12)",
  display: "inline-block",
  flex: "0 0 auto",
  height: "1.15rem",
  overflow: "hidden",
  width: "1.7rem",
};

function CountryFlag({
  country,
  flagStyle,
}: {
  country: string;
  flagStyle: CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ ...flagBaseStyle, ...flagStyle }}
      title={`Bandera de ${country}`}
    />
  );
}

export function CountryCodeSelect({
  className = "",
  disabled,
  id,
  label,
  onChange,
  value,
  ...props
}: CountryCodeSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-listbox`;
  const [open, setOpen] = useState(false);
  const selected =
    PHONE_COUNTRY_OPTIONS.find((option) => option.code === value) ?? PHONE_COUNTRY_OPTIONS[0];

  const selectOption = (code: string) => {
    setOpen(false);
    onChange?.({
      target: { value: code },
      currentTarget: { value: code },
    } as ChangeEvent<HTMLSelectElement>);
  };

  return (
    <div className={`relative grid gap-1 ${className}`}>
      <label className="text-sm font-medium text-slate-800" id={`${selectId}-label`}>
        {label}
      </label>
      <button
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-labelledby={`${selectId}-label`}
        className="flex h-10 items-center justify-between gap-3 rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-slate-950 shadow-sm transition hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
        disabled={disabled}
        id={selectId}
        onClick={() => setOpen((current) => !current)}
        role="combobox"
        type="button"
      >
        <span className="flex min-w-0 items-center gap-2" id={`${selectId}-value`}>
          <CountryFlag country={selected.country} flagStyle={selected.flagStyle} />
          <span className="truncate">
            {selected.country} {selected.code}
          </span>
        </span>
        <span aria-hidden="true" className="text-slate-500">
          ▾
        </span>
      </button>
      {open ? (
        <div
          className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-slate-200 bg-white shadow-xl"
          id={listboxId}
          role="listbox"
        >
          {PHONE_COUNTRY_OPTIONS.map((option) => (
            <button
              aria-label={`${option.country} ${option.code}`}
              aria-selected={selected.code === option.code}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-950 hover:bg-blue-50"
              key={option.code}
              onClick={() => selectOption(option.code)}
              role="option"
              type="button"
            >
              <CountryFlag country={option.country} flagStyle={option.flagStyle} />
              <span className="font-medium">{option.country}</span>
              <span className="text-slate-500">{option.code}</span>
            </button>
          ))}
        </div>
      ) : null}
      <input name={props.name} type="hidden" value={String(selected.code)} />
    </div>
  );
}
