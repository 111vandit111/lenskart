import { useState, type SyntheticEvent } from "react";

import { fieldId } from "@/components/prescription/eye-fieldset";
import { toast } from "@/components/ui/toast";
import {
  EYES,
  FIELDS,
  STEP_LABEL,
  toNumericText,
  validatePrescription,
  type Eye,
  type FieldError,
  type FieldName,
  type FieldRef,
  type PrescriptionInput,
} from "@/lib/prescription/validate-prescription";

const EMPTY_INPUT: PrescriptionInput = {
  right: { sph: "", cyl: "", axis: "" },
  left: { sph: "", cyl: "", axis: "" },
};
const ALL_FIELD_IDS = EYES.flatMap((eye) =>
  FIELDS.map((field) => fieldId(eye, field)),
);
const DOCTOR_TOAST_ID = "check-with-doctor";
const DOCTOR_TOAST_DURATION_MS = 8000;

function showDoctorToast() {
  // A fixed id keeps repeated triggers from stacking up.
  toast.add({
    id: DOCTOR_TOAST_ID,
    type: "warning",
    title: "Check with your eye doctor first",
    description:
      `Lens powers come in steps of ${STEP_LABEL}. Confirm the correct value before using our suggestion.`,
    timeout: DOCTOR_TOAST_DURATION_MS,
  });
}

const isStepError = (error: FieldError) => error.code === "invalid_step";

function withFieldValue(
  input: PrescriptionInput,
  eye: Eye,
  field: FieldName,
  value: string,
): PrescriptionInput {
  return { ...input, [eye]: { ...input[eye], [field]: value } };
}

function focusField(form: HTMLFormElement, { eye, field }: FieldError) {
  const element = form.elements.namedItem(fieldId(eye, field));
  if (element instanceof HTMLElement) element.focus();
}

export function usePrescriptionForm() {
  const [input, setInput] = useState(EMPTY_INPUT);
  const [touchedIds, setTouchedIds] = useState<string[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const result = validatePrescription(input);
  const isTouched = ({ eye, field }: FieldRef) =>
    touchedIds.includes(fieldId(eye, field));
  const visibleErrors = result.errors.filter(isTouched);
  // A warning comparing both eyes waits until both inputs have been filled in.
  const visibleWarnings = result.warnings.filter(({ fields }) =>
    fields.every(isTouched),
  );

  function handleFieldChange(eye: Eye, field: FieldName, value: string) {
    setInput((current) =>
      withFieldValue(current, eye, field, toNumericText(value)),
    );
    setIsChecked(false);
  }

  function handleFieldBlur(eye: Eye, field: FieldName) {
    // Tabbing through an empty field shouldn't raise an error yet.
    if (input[eye][field].trim() === "") return;

    const id = fieldId(eye, field);
    setTouchedIds((ids) => (ids.includes(id) ? ids : [...ids, id]));

    const hasStepError = result.errors.some(
      (error) =>
        error.eye === eye && error.field === field && isStepError(error),
    );
    // While the dialog is open the toast would sit behind it, so closing shows it.
    if (hasStepError && !isDialogOpen) showDoctorToast();
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouchedIds(ALL_FIELD_IDS);
    setIsChecked(true);
    setIsDialogOpen(true);

    const [firstError] = result.errors;
    if (!firstError) return;
    focusField(event.currentTarget, firstError);
  }

  function handleDialogOpenChange(isOpen: boolean) {
    setIsDialogOpen(isOpen);
    if (!isOpen && result.errors.some(isStepError)) showDoctorToast();
  }

  function handleClear() {
    setInput(EMPTY_INPUT);
    setTouchedIds([]);
    setIsChecked(false);
    toast.close(DOCTOR_TOAST_ID);
  }

  return {
    input,
    result,
    visibleErrors,
    visibleWarnings,
    isChecked,
    isDialogOpen,
    handleDialogOpenChange,
    handleFieldChange,
    handleFieldBlur,
    handleSubmit,
    handleClear,
  };
}
