import { forwardRef, useId } from "react";
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
}

function FieldShell({
  id,
  label,
  error,
  hint,
  optional,
  children,
  className,
}: FieldShellProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[0.8rem] font-semibold text-ink">
          {label}
          {optional ? (
            <span className="ml-1 font-normal text-muted">(optional)</span>
          ) : null}
        </label>
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  containerClassName?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  function FormInput(
    {
      label,
      error,
      hint,
      optional,
      containerClassName,
      leadingIcon,
      trailingIcon,
      className,
      id,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? `field-${generatedId}`;
    const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

    return (
      <FieldShell
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        optional={optional}
        className={containerClassName}
      >
        <div className="relative">
          {leadingIcon ? (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={fieldId}
            className={cn(
              "field-input",
              leadingIcon ? "pl-10" : undefined,
              trailingIcon ? "pr-11" : undefined,
              className,
            )}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            {...props}
          />
          {trailingIcon ? (
            <span className="absolute right-2 top-1/2 -translate-y-1/2">{trailingIcon}</span>
          ) : null}
        </div>
      </FieldShell>
    );
  },
);

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  containerClassName?: string;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  function FormTextarea(
    { label, error, hint, optional, containerClassName, className, id, ...props },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? `field-${generatedId}`;
    const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

    return (
      <FieldShell
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        optional={optional}
        className={containerClassName}
      >
        <textarea
          ref={ref}
          id={fieldId}
          className={cn("field-input min-h-28 resize-y", className)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        />
      </FieldShell>
    );
  },
);

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  containerClassName?: string;
  children: React.ReactNode;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  function FormSelect(
    { label, error, hint, optional, containerClassName, className, id, children, ...props },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? `field-${generatedId}`;
    const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

    return (
      <FieldShell
        id={fieldId}
        label={label}
        error={error}
        hint={hint}
        optional={optional}
        className={containerClassName}
      >
        <select
          ref={ref}
          id={fieldId}
          className={cn("field-input appearance-none pr-9", className)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          {...props}
        >
          {children}
        </select>
      </FieldShell>
    );
  },
);
