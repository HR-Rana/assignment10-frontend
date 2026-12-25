"use client";

import { useEffect, useState } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

/**
 * Confirmation dialog for approving or rejecting a seller application.
 * `decision` is "approved" | "rejected" | null (closed).
 * `onConfirm(reason)` is called with the rejection reason (empty string when approving).
 */
export default function ApplicationDecisionDialog({
  open,
  decision,
  application,
  applicantName,
  loading = false,
  onCancel,
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const rejecting = decision === "rejected";

  useEffect(() => {
    if (open) {
      setReason("");
      setError("");
    }
  }, [open, decision]);

  const submit = () => {
    if (rejecting) {
      const trimmed = reason.trim();
      if (trimmed.length < 3) {
        setError("Please give the applicant a clear reason (at least 3 characters).");
        return;
      }
      if (trimmed.length > 500) {
        setError("Reason must be 500 characters or fewer.");
        return;
      }
      onConfirm(trimmed);
      return;
    }
    onConfirm("");
  };

  const name = applicantName || "This applicant";
  const business = application?.businessName;

  return (
    <ConfirmDialog
      open={open}
      tone={rejecting ? "danger" : "brand"}
      title={rejecting ? "Reject this seller application?" : "Approve this seller application?"}
      description={
        rejecting
          ? `${name} will remain a buyer account and will be notified with your reason. They can update their details and re-submit the application at any time.`
          : `${name}${business ? ` (${business})` : ""} will become an approved Bechedaw seller and can start publishing listings right away. The business name and description from the application are copied to their profile and their application is marked approved.`
      }
      confirmLabel={loading ? "Saving…" : rejecting ? "Yes, reject application" : "Yes, approve seller"}
      cancelLabel="Cancel"
      loading={loading}
      onConfirm={submit}
      onCancel={onCancel}
    >
      {rejecting ? (
        <div className="mt-4">
          <label htmlFor="application-rejection-reason" className="field-label">
            Reason for rejection
          </label>
          <textarea
            id="application-rejection-reason"
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setError("");
            }}
            placeholder="e.g. The uploaded NID photo is blurry — please upload a clear photo showing all four corners."
            className="field-textarea"
            aria-invalid={error ? "true" : undefined}
          />
          <div className="mt-1 flex items-start justify-between gap-3">
            {error ? (
              <p className="field-error !mt-0">{error}</p>
            ) : (
              <span className="text-[11px] leading-relaxed text-base-content/45">
                Shown to the applicant in their notification and on their Become a Seller page.
              </span>
            )}
            <span className="shrink-0 text-[11px] text-base-content/40">{reason.length}/500</span>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs leading-relaxed text-brand-900">
          <span>
            <strong>What happens next:</strong> the applicant&apos;s role changes to seller with approved status, they get
            a notification, and their seller dashboard unlocks immediately.
          </span>
        </div>
      )}
    </ConfirmDialog>
  );
}
