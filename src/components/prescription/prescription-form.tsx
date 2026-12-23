"use client";

import { EyeFieldset } from "@/components/prescription/eye-fieldset";
import { PrescriptionDialog } from "@/components/prescription/prescription-dialog";
import { PrescriptionFooter } from "@/components/prescription/prescription-footer";
import { usePrescriptionForm } from "@/components/prescription/use-prescription-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EYES } from "@/lib/prescription/validate-prescription";

export function PrescriptionForm() {
  const {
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
  } = usePrescriptionForm();

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl">Check your prescription</h1>
          </CardTitle>
          <CardDescription>
            Enter the values exactly as written, including the plus or minus
            sign.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8 sm:grid-cols-2">
          {EYES.map((eye) => (
            <EyeFieldset
              key={eye}
              eye={eye}
              values={input[eye]}
              errors={visibleErrors.filter((error) => error.eye === eye)}
              warnings={visibleWarnings}
              onFieldChange={handleFieldChange}
              onFieldBlur={handleFieldBlur}
            />
          ))}
        </CardContent>
        <PrescriptionFooter
          result={result}
          isChecked={isChecked}
          onClear={handleClear}
        />
      </Card>
      <PrescriptionDialog
        result={result}
        isOpen={isDialogOpen}
        onOpenChange={handleDialogOpenChange}
      />
    </form>
  );
}
