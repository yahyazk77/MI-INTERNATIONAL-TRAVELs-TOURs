"use client";

import { AlertTriangle, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "success" | "default";
  loading?: boolean;
}

export function ConfirmationModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  loading = false,
}: ConfirmationModalProps) {
  const Icon = tone === "danger" ? Trash2 : tone === "success" ? CheckCircle2 : AlertTriangle;
  const iconClass =
    tone === "danger"
      ? "bg-rose-50 text-rose-600"
      : tone === "success"
        ? "bg-emerald-50 text-brand"
        : "bg-amber-50 text-amber-600";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${iconClass}`}>
          <Icon className="h-5 w-5" />
        </span>
        <p className="pt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
    </Modal>
  );
}
