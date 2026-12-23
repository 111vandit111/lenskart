export const EYES = ["right", "left"] as const;
export const FIELDS = ["sph", "cyl", "axis"] as const;

export type Eye = (typeof EYES)[number];
export type FieldName = (typeof FIELDS)[number];
type PowerField = Exclude<FieldName, "axis">;

export const EYE_LABELS: Record<Eye, string> = {
  right: "Right eye (OD)",
  left: "Left eye (OS)",
};

export const FIELD_LABELS: Record<FieldName, string> = {
  sph: "SPH",
  cyl: "CYL",
  axis: "Axis",
};

export const LIMITS: Record<FieldName, { min: number; max: number }> = {
  sph: { min: -20, max: 20 },
  cyl: { min: -6, max: 6 },
  axis: { min: 1, max: 180 },
};

/** Beyond these magnitudes a power is possible but rare, so it only warns. */
export const UNUSUAL_POWER: Record<PowerField, number> = { sph: 10, cyl: 3 };
export const UNUSUAL_SPH_DIFFERENCE = 3;

export const STEPS_PER_DIOPTRE = 4;
export const STEP_LABEL = (1 / STEPS_PER_DIOPTRE).toFixed(2);
const MISSING_DECIMAL_FACTOR = 100;
const NUMBER_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)$/;
const NON_NUMERIC_PATTERN = /[^\d.+-]/g;

export type ErrorCode =
  | "required"
  | "not_a_number"
  | "out_of_range"
  | "invalid_step"
  | "not_whole"
  | "axis_required"
  | "axis_without_cyl";

export type WarningCode =
  | "unusual_power"
  | "axis_ignored"
  | "large_eye_difference"
  | "mixed_cyl_signs";

export type EyeInput = Record<FieldName, string>;
export type PrescriptionInput = Record<Eye, EyeInput>;

export type FieldError = {
  eye: Eye;
  field: FieldName;
  code: ErrorCode;
  message: string;
};

export type FieldRef = { eye: Eye; field: FieldName };

export type Warning = {
  code: WarningCode;
  message: string;
  /** Every input the warning is about, so each can be highlighted. */
  fields: FieldRef[];
};

export type EyeValues = { sph: number; cyl: number; axis: number | null };

export type ValidationResult = {
  errors: FieldError[];
  warnings: Warning[];
  /** Parsed values, or null when there is any error. */
  prescription: Record<Eye, EyeValues> | null;
};

type Problem = { code: ErrorCode; message: string };
/** `value` is kept for bad-but-numeric input, so CYL can still require an Axis. */
type Parsed = { value: number | null; problem: Problem | null };

export function formatPower(value: number): string {
  if (value === 0) return "0.00";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
}

const isQuarterStep = (value: number) =>
  Number.isInteger(value * STEPS_PER_DIOPTRE);

const isInRange = (field: FieldName, value: number) =>
  value >= LIMITS[field].min && value <= LIMITS[field].max;

/** Trims, and turns pasted typographic minus signs into "-". */
const normalise = (raw: string) => raw.trim().replace(/[\u2212\u2013]/g, "-");

/** Keeps only digits, a point, "+" and "-". A decimal comma becomes a point. */
export const toNumericText = (raw: string) =>
  normalise(raw).replace(/,/g, ".").replace(NON_NUMERIC_PATTERN, "");

function rangeProblem(field: PowerField, value: number): Problem {
  const { min, max } = LIMITS[field];
  const label = FIELD_LABELS[field];
  const message = `${label} must be between ${formatPower(min)} and ${formatPower(max)}.`;
  const withDecimal = value / MISSING_DECIMAL_FACTOR;
  const isLikelyMissingDecimal =
    isInRange(field, withDecimal) && isQuarterStep(withDecimal);

  return {
    code: "out_of_range",
    message: isLikelyMissingDecimal
      ? `${message} Did you mean ${formatPower(withDecimal)}?`
      : message,
  };
}

function parsePower(field: PowerField, raw: string): Parsed {
  const text = normalise(raw);
  const label = FIELD_LABELS[field];

  if (text === "") {
    const problem: Problem | null =
      field === "sph"
        ? {
            code: "required",
            message: "Enter SPH. Use 0.00 if this eye needs no correction.",
          }
        : null;
    return { value: null, problem };
  }
  if (!NUMBER_PATTERN.test(text)) {
    return {
      value: null,
      problem: {
        code: "not_a_number",
        message: `${label} must be a number, such as -2.25 or +1.50.`,
      },
    };
  }

  const value = Number(text);
  if (!isInRange(field, value)) {
    return { value, problem: rangeProblem(field, value) };
  }
  if (!isQuarterStep(value)) {
    const nearest = Math.round(value * STEPS_PER_DIOPTRE) / STEPS_PER_DIOPTRE;
    return {
      value,
      problem: {
        code: "invalid_step",
        message: `${label} must be in steps of ${STEP_LABEL}. The nearest value is ${formatPower(nearest)}.`,
      },
    };
  }
  return { value, problem: null };
}

function parseAxis(raw: string): Parsed {
  const text = normalise(raw);
  const { min, max } = LIMITS.axis;

  if (text === "") return { value: null, problem: null };
  if (!NUMBER_PATTERN.test(text)) {
    return {
      value: null,
      problem: {
        code: "not_a_number",
        message: `Axis must be a whole number from ${min} to ${max}.`,
      },
    };
  }

  const value = Number(text);
  if (value === 0) {
    return {
      value,
      problem: {
        code: "out_of_range",
        message: `Axis must be between ${min} and ${max} degrees. An axis of 0 is written as ${max}.`,
      },
    };
  }
  if (!isInRange("axis", value)) {
    return {
      value,
      problem: {
        code: "out_of_range",
        message: `Axis must be between ${min} and ${max} degrees.`,
      },
    };
  }
  if (!Number.isInteger(value)) {
    return {
      value,
      problem: {
        code: "not_whole",
        message: "Axis must be a whole number of degrees, with no decimals.",
      },
    };
  }
  return { value, problem: null };
}

/** Rules that need both CYL and Axis. A problem with Axis itself comes first. */
function findAxisProblem(cyl: Parsed, axis: Parsed, isCylBlank: boolean) {
  if (axis.problem) return axis.problem;
  if (cyl.value && axis.value === null) {
    return {
      code: "axis_required",
      message: "Enter Axis. It is required when CYL is not zero.",
    } satisfies Problem;
  }
  if (isCylBlank && axis.value !== null) {
    return {
      code: "axis_without_cyl",
      message: "Axis needs a CYL value. Enter CYL, or clear Axis.",
    } satisfies Problem;
  }
  return null;
}

function validateEye(eye: Eye, input: EyeInput) {
  const sph = parsePower("sph", input.sph);
  const cyl = parsePower("cyl", input.cyl);
  const axis = parseAxis(input.axis);

  const problems: Record<FieldName, Problem | null> = {
    sph: sph.problem,
    cyl: cyl.problem,
    axis: findAxisProblem(cyl, axis, input.cyl.trim() === ""),
  };
  const errors = FIELDS.flatMap((field): FieldError[] => {
    const problem = problems[field];
    return problem ? [{ eye, field, ...problem }] : [];
  });

  const warnings: Warning[] = [];
  for (const [field, parsed] of [["sph", sph], ["cyl", cyl]] as const) {
    const { value, problem } = parsed;
    if (problem || value === null) continue;
    if (Math.abs(value) > UNUSUAL_POWER[field]) {
      warnings.push({
        code: "unusual_power",
        message: `${EYE_LABELS[eye]}: ${FIELD_LABELS[field]} ${formatPower(value)} is unusually strong.`,
        fields: [{ eye, field }],
      });
    }
  }
  if (cyl.value === 0 && axis.value !== null && !axis.problem) {
    warnings.push({
      code: "axis_ignored",
      message: `${EYE_LABELS[eye]}: Axis has no effect when CYL is 0.00, so it is ignored.`,
      fields: [{ eye, field: "axis" }],
    });
  }

  const values: EyeValues = {
    sph: sph.value ?? 0,
    cyl: cyl.value ?? 0,
    axis: cyl.value ? axis.value : null,
  };
  return { errors, warnings, values };
}

const inBothEyes = (field: FieldName): FieldRef[] =>
  EYES.map((eye) => ({ eye, field }));

function compareEyes(right: EyeValues, left: EyeValues): Warning[] {
  const warnings: Warning[] = [];
  const difference = Math.abs(right.sph - left.sph);

  if (difference > UNUSUAL_SPH_DIFFERENCE) {
    warnings.push({
      code: "large_eye_difference",
      message: `SPH differs by ${difference.toFixed(2)} between the eyes, which is unusual. Check the plus and minus signs.`,
      fields: inBothEyes("sph"),
    });
  }
  if (right.cyl * left.cyl < 0) {
    warnings.push({
      code: "mixed_cyl_signs",
      message:
        "CYL is plus in one eye and minus in the other. A prescription normally uses the same sign for both.",
      fields: inBothEyes("cyl"),
    });
  }
  return warnings;
}

export function validatePrescription(
  input: PrescriptionInput,
): ValidationResult {
  const right = validateEye("right", input.right);
  const left = validateEye("left", input.left);
  const errors = [...right.errors, ...left.errors];
  const warnings = [...right.warnings, ...left.warnings];

  if (errors.length > 0) return { errors, warnings, prescription: null };

  return {
    errors,
    warnings: [...warnings, ...compareEyes(right.values, left.values)],
    prescription: { right: right.values, left: left.values },
  };
}
