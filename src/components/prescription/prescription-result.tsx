import { CircleCheckIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  EYE_LABELS,
  EYES,
  formatPower,
  type EyeValues,
  type ValidationResult,
} from "@/lib/prescription/validate-prescription";

function describeEye({ sph, cyl, axis }: EyeValues) {
  const sphere = `SPH ${formatPower(sph)}`;
  return axis === null
    ? `${sphere}, no CYL`
    : `${sphere}, CYL ${formatPower(cyl)}, Axis ${axis}`;
}

export function PrescriptionResult({ result }: { result: ValidationResult }) {
  const { errors, warnings, prescription } = result;

  return (
    <div className="flex w-full flex-col gap-3">
      {prescription ? (
        <Alert>
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>All values are within the accepted ranges</AlertTitle>
          <AlertDescription>
            {EYES.map((eye) => (
              <div key={eye}>
                {EYE_LABELS[eye]}: {describeEye(prescription[eye])}
              </div>
            ))}
          </AlertDescription>
        </Alert>
      ) : (
        <Alert variant="destructive">
          <OctagonXIcon aria-hidden="true" />
          <AlertTitle>
            {errors.length === 1
              ? "1 value needs fixing"
              : `${errors.length} values need fixing`}
          </AlertTitle>
          <AlertDescription>
            Correct the highlighted fields, then check again.
          </AlertDescription>
        </Alert>
      )}
      {warnings.length > 0 && (
        <Alert>
          <TriangleAlertIcon aria-hidden="true" className="stroke-warning" />
          <AlertTitle className="text-warning">Please double-check</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4 text-warning">
              {warnings.map(({ message }) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
