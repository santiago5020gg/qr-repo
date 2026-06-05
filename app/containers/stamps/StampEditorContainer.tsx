import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";

import { StampEditor } from "@/components/stamps/StampEditor";

type StampEditorContainerProps = {
  membership: {
    currentStamps: number;
    fullName: string;
    membershipId: string;
    requiredStamps: number;
  };
  primaryColor?: string;
};

type StampEditorState = {
  currentStamps: number;
  requiredStamps: number;
};

type StampMutationResult = {
  activeCycle: {
    currentStamps: number;
  };
};

export function StampEditorContainer({ membership, primaryColor }: StampEditorContainerProps) {
  const { mutate: mutateGlobal } = useSWRConfig();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { data, mutate } = useSWR<StampEditorState>(
    ["stamp-editor", membership.membershipId],
    null,
    {
      fallbackData: {
        currentStamps: membership.currentStamps,
        requiredStamps: membership.requiredStamps,
      },
    },
  );
  const state = data ?? {
    currentStamps: membership.currentStamps,
    requiredStamps: membership.requiredStamps,
  };

  const update = async (action: "ADD" | "REMOVE") => {
    setError(null);
    setLoading(true);
    const optimisticStamps = action === "ADD"
      ? Math.min(state.currentStamps + 1, state.requiredStamps)
      : Math.max(state.currentStamps - 1, 0);

    try {
      await mutate(async () => {
        const response = await fetch(`/api/owner/memberships/${membership.membershipId}/stamps`, {
          body: JSON.stringify({ action }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(payload?.message ?? "No se pudo actualizar el sello");
        }
        const result = (await response.json()) as StampMutationResult;
        return {
          currentStamps: result.activeCycle.currentStamps,
          requiredStamps: state.requiredStamps,
        };
      }, {
        optimisticData: {
          currentStamps: optimisticStamps,
          requiredStamps: state.requiredStamps,
        },
        revalidate: false,
        rollbackOnError: true,
      });
      await mutateGlobal(
        (key) => {
          const resource = typeof key === "string"
            ? key
            : Array.isArray(key) && typeof key[0] === "string"
              ? key[0]
              : undefined;
          return Boolean(resource && (
            resource === "/api/owner/dashboard"
            || resource.startsWith("/api/owner/customers")
            || resource.startsWith("/api/customer/membership/")
          ));
        },
        undefined,
        { revalidate: true },
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "No se pudo actualizar el sello");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white p-6 shadow">
      <h2 className="text-xl font-black">{membership.fullName}</h2>
      <p className="mt-2 text-sm text-slate-600">
        {state.currentStamps} de {state.requiredStamps} sellos
      </p>
      <div className="mt-5">
        <StampEditor
          currentStamps={state.currentStamps}
          error={error}
          loading={loading}
          onAdd={() => void update("ADD")}
          onRemove={() => void update("REMOVE")}
          primaryColor={primaryColor}
          requiredStamps={state.requiredStamps}
        />
      </div>
    </section>
  );
}
