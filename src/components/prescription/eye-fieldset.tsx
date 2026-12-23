import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  EYE_LABELS,
  FIELD_LABELS,
  FIELDS,
  formatPower,
  LIMITS,
  type Eye,
  type EyeInput,
  type FieldError as PrescriptionError,
  type FieldName,
  type Warning,
} from "@/lib/prescription/validate-prescription";

const powerRange = ({ min, max }: { min: number; max: number }) =>
  `${formatPower(min)} to ${formatPower(max)}`;

const FIELD_HINTS: Record<FieldName, string> = {
  sph: powerRange(LIMITS.sph),
  cyl: `${powerRange(LIMITS.cyl)}, or blank`,
  axis: `${LIMITS.axis.min} to ${LIMITS.axis.max}, only with CYL`,
};

const PLACEHOLDERS: Record<FieldName, string> = {
  sph: "e.g. -2.25",
  cyl: "e.g. -0.75",
  axis: "e.g. 90",
};

export const fieldId = (eye: Eye, field: FieldName) => `${eye}-${field}`;

type EyeFieldsetProps = {
  eye: Eye;
  values: EyeInput;
  errors: PrescriptionError[];
  warnings: Warning[];
  onFieldChange: (eye: Eye, field: FieldName, value: string) => void;
  onFieldBlur: (eye: Eye, field: FieldName) => void;
};

export function EyeFieldset({
  eye,
  values,
  errors,
  warnings,
  onFieldChange,
  onFieldBlur,
}: EyeFieldsetProps) {
  return (
    <FieldSet className="min-w-0">
      <FieldLegend>{EYE_LABELS[eye]}</FieldLegend>
      {FIELDS.map((field) => {
        const id = fieldId(eye, field);
        const error = errors.find((item) => item.field === field);
        // An error takes priority, so the input never shows both states.
        const fieldWarnings = error
          ? []
          : warnings.filter(({ fields }) =>
              fields.some((item) => item.eye === eye && item.field === field),
            );
        const hasWarning = fieldWarnings.length > 0;

        return (
          <Field key={field} data-invalid={Boolean(error)}>
            <FieldLabel htmlFor={id}>{FIELD_LABELS[field]}</FieldLabel>
            <Input
              id={id}
              name={id}
              className={cn(
                "h-11",
                hasWarning &&
                  "border-warning-highlight bg-warning-highlight/10 ring-3 ring-warning-highlight/40",
              )}
              // Decimal keypads on iOS have no minus key, so only Axis uses one.
              inputMode={field === "axis" ? "numeric" : "text"}
              autoComplete="off"
              placeholder={PLACEHOLDERS[field]}
              value={values[field]}
              aria-invalid={Boolean(error)}
              aria-describedby={cn(
                `${id}-hint`,
                error && `${id}-error`,
                hasWarning && `${id}-warning`,
              )}
              onChange={(event) =>
                onFieldChange(eye, field, event.target.value)
              }
              onBlur={() => onFieldBlur(eye, field)}
            />
            <FieldDescription id={`${id}-hint`}>
              {FIELD_HINTS[field]}
            </FieldDescription>
            {error && (
              <FieldError id={`${id}-error`}>{error.message}</FieldError>
            )}
            {hasWarning && (
              <div id={`${id}-warning`} role="status">
                {fieldWarnings.map(({ code, message }) => (
                  <FieldDescription key={code} className="text-warning">
                    {message}
                  </FieldDescription>
                ))}
              </div>
            )}
          </Field>
        );
      })}
    </FieldSet>
  );
}
