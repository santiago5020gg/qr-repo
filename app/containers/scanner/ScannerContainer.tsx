import type { Html5Qrcode } from "html5-qrcode";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  ManualCustomerSearch,
  type MembershipSummary,
} from "@/components/scanner/ManualCustomerSearch";
import { QrScanner } from "@/components/scanner/QrScanner";
import { StampEditorContainer } from "@/containers/stamps/StampEditorContainer";

export type ScannerAdapter = {
  start: (onScan: (value: string) => void) => Promise<void>;
  stop: () => Promise<void> | void;
};

function createBrowserScanner(): ScannerAdapter {
  let htmlScanner: Html5Qrcode | undefined;
  return {
    async start(onScan) {
      const { Html5Qrcode } = await import("html5-qrcode");
      htmlScanner = new Html5Qrcode("customer-qr-reader");
      await htmlScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { height: 240, width: 240 } },
        onScan,
        () => undefined,
      );
    },
    async stop() {
      await htmlScanner?.stop();
    },
  };
}

function extractToken(value: string) {
  try {
    return new URL(value, window.location.origin).searchParams.get("token") ?? value;
  } catch {
    return value;
  }
}

export function ScannerContainer({ scanner }: { scanner?: ScannerAdapter }) {
  const activeScanner = useMemo(() => scanner ?? createBrowserScanner(), [scanner]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [items, setItems] = useState<MembershipSummary[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [manualVisible, setManualVisible] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MembershipSummary>();

  const lookup = useCallback(async (parameters: string) => {
    setLookupLoading(true);
    try {
      const response = await fetch(`/api/owner/memberships/lookup?${parameters}`);
      if (!response.ok) throw new Error("No se encontró la membresía");
      const payload = (await response.json()) as { items: MembershipSummary[] };
      setItems(payload.items);
      if (payload.items.length === 1) setSelected(payload.items[0]);
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "No se pudo buscar el cliente");
      setManualVisible(true);
    } finally {
      setLookupLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (token) {
      queueMicrotask(() => {
        void lookup(`token=${encodeURIComponent(token)}`);
      });
    }
  }, [lookup]);

  useEffect(() => {
    return () => {
      void activeScanner.stop();
    };
  }, [activeScanner]);

  useEffect(() => {
    if (!query.trim()) return;
    const timeout = window.setTimeout(() => {
      void lookup(`query=${encodeURIComponent(query.trim())}`);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [lookup, query]);

  const startCamera = async () => {
    setCameraLoading(true);
    setCameraError(null);
    try {
      await activeScanner.start((value) => {
        void lookup(`token=${encodeURIComponent(extractToken(value))}`)
          .finally(() => activeScanner.stop());
      });
    } catch {
      setCameraError("No se pudo acceder a la cámara. Usa la búsqueda manual.");
      setManualVisible(true);
    } finally {
      setCameraLoading(false);
    }
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    if (!value.trim()) setItems([]);
  };

  return (
    <div className="grid gap-5">
      <QrScanner error={cameraError} loading={cameraLoading} onStart={startCamera} />
      {manualVisible ? (
        <ManualCustomerSearch
          items={items}
          loading={lookupLoading}
          onChange={changeQuery}
          onSelect={setSelected}
          query={query}
        />
      ) : null}
      {selected ? <StampEditorContainer membership={selected} /> : null}
    </div>
  );
}
