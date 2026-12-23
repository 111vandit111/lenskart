import type { MouseEvent } from "react";

import { PrescriptionResult } from "@/components/prescription/prescription-result";
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import type { ValidationResult } from "@/lib/prescription/validate-prescription";

// Keeps the input focused, so a blur error can't move the button before the click lands.
const keepInputFocus = (event: MouseEvent) => event.preventDefault();

type PrescriptionFooterProps = {
  result: ValidationResult;
  isChecked: boolean;
  onClear: () => void;
};

export function PrescriptionFooter({
  result,
  isChecked,
  onClear,
}: PrescriptionFooterProps) {
  return (
    <CardFooter className="flex-col items-stretch gap-4">
      {isChecked && <PrescriptionResult result={result} />}
      <div className="flex gap-2">
        <Button
          type="submit"
          className="h-11 px-4"
          onMouseDown={keepInputFocus}
        >
          Check prescription
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11 px-4"
          onMouseDown={keepInputFocus}
          onClick={onClear}
        >
          Clear
        </Button>
      </div>
      <p className="text-muted-foreground">
        This checks that values are plausible. It can&apos;t confirm they are
        right for you, so follow your eye doctor&apos;s prescription.
      </p>
    </CardFooter>
  );
}
