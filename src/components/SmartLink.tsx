"use client";

import Link, { type LinkProps } from "next/link";
import { useSyncExternalStore, type ComponentProps } from "react";

type ConnectionLike = {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
};

function getConnection(): ConnectionLike | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as Navigator & { connection?: ConnectionLike }).connection;
}

function subscribeConnection(callback: () => void) {
  const conn = getConnection();
  conn?.addEventListener?.("change", callback);
  return () => conn?.removeEventListener?.("change", callback);
}

function getConstrainedSnapshot(): boolean {
  const conn = getConnection();
  if (!conn) return false;
  return Boolean(
    conn.saveData ||
      conn.effectiveType === "slow-2g" ||
      conn.effectiveType === "2g"
  );
}

type SmartLinkProps = Omit<ComponentProps<typeof Link>, "prefetch"> &
  Pick<LinkProps, "prefetch">;

/** Wrapper around next/link that respects Data Saver / 2G by skipping automatic prefetch. */
export function SmartLink({ prefetch, ...props }: SmartLinkProps) {
  const constrained = useSyncExternalStore(
    subscribeConnection,
    getConstrainedSnapshot,
    () => false
  );

  return (
    <Link
      {...props}
      prefetch={prefetch !== undefined ? prefetch : constrained ? false : undefined}
    />
  );
}
