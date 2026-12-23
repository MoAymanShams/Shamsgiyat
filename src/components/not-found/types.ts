import type { ComponentType } from "react";

export type VariantId =
  | "horizon"
  | "eclipse"
  | "sundial"
  | "flare"
  | "orbit"
  | "astrolabe";

export interface NotFoundVariant {
  id: VariantId;
  arLabel: string;
  enLabel: string;
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
}

export interface NotFoundSceneProps {
  variant: NotFoundVariant;
  isAr: boolean;
  BackIcon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  switcher: React.ReactNode;
}
