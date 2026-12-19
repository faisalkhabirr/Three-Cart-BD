"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useToast } from "@/components/admin/toast-provider";
import { readApiError } from "@/lib/api-error";
import { trapTabKey } from "@/lib/focus-trap";

export function ProductDeleteButton({
  productId,
  productName,
  redirectTo,
  disabled = false,
  className = "",
}: {
  productId: string;
  productName: string;
  redirectTo?: string;
  disabled?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        setOpen(false);
        return;
      }
      trapTabKey(dialogRef.current, event);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, busy]);

  async function confirmDelete() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/admin/products/${productId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const parsed = await readApiError(response);
        setError(parsed.message);
        return;
      }
      const body = (await response.json().catch(() => null)) as {
        data?: { mode?: "permanent" | "hidden" };
      } | null;
      const mode = body?.data?.mode;
      setOpen(false);
      toast.success(
        mode === "hidden"
          ? "Product removed from the store and product list."
          : "Product permanently deleted.",
      );
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        disabled={disabled}
        aria-label={`Delete product ${productName}`}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-danger/40 px-3 text-sm font-medium text-danger hover:bg-danger/5 disabled:opacity-40 ${className}`}
      >
        Delete product
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-4 backdrop-blur-sm sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) {
              setOpen(false);
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="w-full max-w-md rounded-2xl border border-line bg-paper p-5 shadow-2xl"
          >
            <h3 id={titleId} className="font-display text-2xl">
              Delete product?
            </h3>
            <p className="mt-2 break-words text-sm font-medium">{productName}</p>

            <p className="mt-3 rounded-lg border border-line bg-surface p-3 text-sm leading-6 text-ink/70">
              It will be removed from your website and the product list
              immediately. If it has order or stock history, it will stay
              hidden permanently while order, stock, and audit records are
              kept. Otherwise the product and its images will be permanently
              deleted. This cannot be undone from the admin.
            </p>

            {error ? (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
              >
                {error}
              </p>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => setOpen(false)}
                disabled={busy}
                className="min-h-11 rounded-lg border border-line px-4 text-sm font-medium disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={busy}
                className="min-h-11 rounded-lg bg-danger px-4 text-sm font-medium text-paper disabled:opacity-40"
              >
                {busy ? "Deleting…" : "Delete product"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
