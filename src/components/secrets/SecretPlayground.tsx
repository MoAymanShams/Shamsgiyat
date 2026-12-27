"use client";

import { useCallback, useEffect, useState } from "react";
import {
  disposeSecretAudio,
  type SecretEventDetail,
  type SecretId,
} from "@/lib/secrets";
import { DontPressModal } from "@/components/secrets/DontPressModal";
import { HonestModeBar } from "@/components/secrets/HonestModeBar";
import { SolarTantrumOverlay } from "@/components/secrets/SolarTantrumOverlay";
import { BugWhackModal } from "@/components/secrets/BugWhackModal";
import { ClientFeedbackWidget } from "@/components/secrets/ClientFeedbackWidget";
import { SecretRadioWidget } from "@/components/secrets/SecretRadioWidget";
import { OverthinkerHud } from "@/components/secrets/OverthinkerHud";

const EMPTY_STATE: Record<SecretId, boolean> = {
  "top-secret": false,
  honest: false,
  tantrum: false,
  "bug-whack": false,
  "client-feedback": false,
  "radio-404": false,
  overthinker: false,
};

interface SecretPlaygroundProps {
  initialEvent: {
    action: "open" | "toggle";
    detail: SecretEventDetail;
  } | null;
}

export function SecretPlayground({ initialEvent }: SecretPlaygroundProps) {
  const [active, setActive] = useState<Record<SecretId, boolean>>(() => {
    if (!initialEvent?.detail?.id) return EMPTY_STATE;
    return { ...EMPTY_STATE, [initialEvent.detail.id]: true };
  });

  const closeSecret = useCallback((id: SecretId) => {
    setActive((prev) => (prev[id] ? { ...prev, [id]: false } : prev));
  }, []);

  useEffect(() => {
    const applyAction = (action: "open" | "close" | "toggle", id: SecretId) => {
      setActive((prev) => {
        const nextVal =
          action === "open" ? true : action === "close" ? false : !prev[id];
        if (prev[id] === nextVal) return prev;
        const next = { ...prev, [id]: nextVal };
        // Exclusive modals cannot stack
        if (nextVal && id === "top-secret") next["bug-whack"] = false;
        if (nextVal && id === "bug-whack") next["top-secret"] = false;
        return next;
      });
    };

    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<SecretEventDetail>).detail?.id;
      if (id) applyAction("open", id);
    };
    const onClose = (e: Event) => {
      const id = (e as CustomEvent<SecretEventDetail>).detail?.id;
      if (id) applyAction("close", id);
    };
    const onToggle = (e: Event) => {
      const id = (e as CustomEvent<SecretEventDetail>).detail?.id;
      if (id) applyAction("toggle", id);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setActive((prev) => {
        if (prev["top-secret"]) return { ...prev, "top-secret": false };
        if (prev["bug-whack"]) return { ...prev, "bug-whack": false };
        if (prev["client-feedback"]) return { ...prev, "client-feedback": false };
        if (prev["radio-404"]) return { ...prev, "radio-404": false };
        if (prev.overthinker) return { ...prev, overthinker: false };
        return prev;
      });
    };

    window.addEventListener("shams:secret-open", onOpen);
    window.addEventListener("shams:secret-close", onClose);
    window.addEventListener("shams:secret-toggle", onToggle);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("shams:secret-open", onOpen);
      window.removeEventListener("shams:secret-close", onClose);
      window.removeEventListener("shams:secret-toggle", onToggle);
      window.removeEventListener("keydown", onKeyDown);
      disposeSecretAudio();
    };
  }, []);

  return (
    <>
      {active["top-secret"] && (
        <DontPressModal onClose={() => closeSecret("top-secret")} />
      )}
      {active.honest && (
        <HonestModeBar onClose={() => closeSecret("honest")} />
      )}
      {active.tantrum && (
        <SolarTantrumOverlay onClose={() => closeSecret("tantrum")} />
      )}
      {active["bug-whack"] && (
        <BugWhackModal onClose={() => closeSecret("bug-whack")} />
      )}
      {active["client-feedback"] && (
        <ClientFeedbackWidget onClose={() => closeSecret("client-feedback")} />
      )}
      {active["radio-404"] && (
        <SecretRadioWidget onClose={() => closeSecret("radio-404")} />
      )}
      {active.overthinker && (
        <OverthinkerHud onClose={() => closeSecret("overthinker")} />
      )}
    </>
  );
}
