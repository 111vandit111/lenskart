import assert from "node:assert/strict";
import { test } from "node:test";

import {
  formatPower,
  toNumericText,
  validatePrescription,
  type EyeInput,
} from "./validate-prescription.ts";

const PLAIN_EYE: EyeInput = { sph: "0", cyl: "", axis: "" };

const check = (right: Partial<EyeInput>, left: Partial<EyeInput> = {}) =>
  validatePrescription({
    right: { ...PLAIN_EYE, ...right },
    left: { ...PLAIN_EYE, ...left },
  });

const errorCodes = (right: Partial<EyeInput>) =>
  check(right).errors.map(({ field, code }) => `${field}:${code}`);

const warningCodes = (
  right: Partial<EyeInput>,
  left?: Partial<EyeInput>,
) => check(right, left).warnings.map(({ code }) => code);

test("accepts a typical prescription and returns parsed values", () => {
  const result = check(
    { sph: "-2.25", cyl: "-0.75", axis: "180" },
    { sph: "+1.5", cyl: "-1", axis: "5" },
  );
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.prescription, {
    right: { sph: -2.25, cyl: -0.75, axis: 180 },
    left: { sph: 1.5, cyl: -1, axis: 5 },
  });
});

test("accepts every limit exactly and rejects just past it", () => {
  for (const sph of ["-20", "20"]) assert.deepEqual(errorCodes({ sph }), []);
  for (const sph of ["-20.25", "20.25"])
    assert.deepEqual(errorCodes({ sph }), ["sph:out_of_range"]);

  for (const cyl of ["-6", "6"])
    assert.deepEqual(errorCodes({ cyl, axis: "90" }), []);
  for (const cyl of ["-6.25", "6.25"])
    assert.deepEqual(errorCodes({ cyl, axis: "90" }), ["cyl:out_of_range"]);

  for (const axis of ["1", "180"])
    assert.deepEqual(errorCodes({ cyl: "-1", axis }), []);
  for (const axis of ["0", "181", "-5"])
    assert.deepEqual(errorCodes({ cyl: "-1", axis }), ["axis:out_of_range"]);
});

test("requires SPH for both eyes", () => {
  const { errors, prescription } = check({ sph: "" }, { sph: "  " });
  assert.deepEqual(
    errors.map(({ eye, code }) => `${eye}:${code}`),
    ["right:required", "left:required"],
  );
  assert.equal(prescription, null);
});

test("rejects text that is not a plain number", () => {
  for (const sph of ["abc", "-", ".", "1e1", "2,25", "--2", "0x10", "Infinity"])
    assert.deepEqual(errorCodes({ sph }), ["sph:not_a_number"], sph);
  assert.deepEqual(errorCodes({ cyl: "x" }), ["cyl:not_a_number"]);
  assert.deepEqual(errorCodes({ cyl: "-1", axis: "x" }), ["axis:not_a_number"]);
});

test("suggests the nearest quarter step", () => {
  const [error] = check({ sph: "-2.30" }).errors;
  assert.equal(error.code, "invalid_step");
  assert.match(error.message, /nearest value is -2\.25/);
  assert.match(check({ sph: "-0.1" }).errors[0].message, /value is 0\.00/);
});

test("spots a missing decimal point", () => {
  assert.match(check({ sph: "-225" }).errors[0].message, /mean -2\.25\?/);
  assert.doesNotMatch(check({ sph: "-21" }).errors[0].message, /mean/);
});

test("explains that axis 0 is written as 180", () => {
  const [error] = check({ cyl: "-1", axis: "0" }).errors;
  assert.match(error.message, /written as 180/);
});

test("requires CYL and Axis together", () => {
  assert.deepEqual(errorCodes({ cyl: "-1" }), ["axis:axis_required"]);
  assert.deepEqual(errorCodes({ axis: "90" }), ["axis:axis_without_cyl"]);
  assert.deepEqual(errorCodes({ cyl: "0.00" }), []);
  assert.deepEqual(errorCodes({ cyl: "-1", axis: "90.5" }), ["axis:not_whole"]);
});

test("accepts a typographic minus but not words", () => {
  assert.deepEqual(errorCodes({ sph: "Plano" }), ["sph:not_a_number"]);
  assert.equal(check({ sph: "\u22122.25" }).prescription?.right.sph, -2.25);
});

test("warns about unusual values without rejecting them", () => {
  assert.deepEqual(warningCodes({ sph: "-10" }, { sph: "-10" }), []);
  assert.deepEqual(warningCodes({ sph: "-10.25" }, { sph: "-10" }), [
    "unusual_power",
  ]);
  assert.deepEqual(warningCodes({ cyl: "-3", axis: "9" }), []);
  assert.deepEqual(warningCodes({ cyl: "-3.25", axis: "9" }), [
    "unusual_power",
  ]);
  assert.deepEqual(warningCodes({ sph: "3" }), []);
  assert.deepEqual(warningCodes({ sph: "3.25" }), ["large_eye_difference"]);
  assert.deepEqual(warningCodes({ cyl: "0", axis: "90" }), ["axis_ignored"]);
  assert.deepEqual(
    warningCodes({ cyl: "-1", axis: "9" }, { cyl: "+1", axis: "9" }),
    ["mixed_cyl_signs"],
  );
});

test("links each warning to the inputs it is about", () => {
  const warningFields = (
    right: Partial<EyeInput>,
    left?: Partial<EyeInput>,
  ) =>
    check(right, left).warnings.map(({ fields }) =>
      fields.map(({ eye, field }) => `${eye}:${field}`),
    );

  assert.deepEqual(warningFields({}, { sph: "" }), []);
  assert.deepEqual(warningFields({ sph: "-11" }, { sph: "-10" }), [
    ["right:sph"],
  ]);
  assert.deepEqual(warningFields({}, { cyl: "-3.25", axis: "9" }), [
    ["left:cyl"],
  ]);
  assert.deepEqual(warningFields({ cyl: "0", axis: "90" }), [["right:axis"]]);
  assert.deepEqual(warningFields({ sph: "3.25" }), [["right:sph", "left:sph"]]);
  assert.deepEqual(
    warningFields({ cyl: "-1", axis: "9" }, { cyl: "+1", axis: "9" }),
    [["right:cyl", "left:cyl"]],
  );
});

test("keeps only digits, a point and signs while typing", () => {
  assert.equal(toNumericText("abc"), "");
  assert.equal(toNumericText("-2.25D"), "-2.25");
  assert.equal(toNumericText("+1.5"), "+1.5");
  assert.equal(toNumericText("90°"), "90");
  assert.equal(toNumericText("\u22121,50"), "-1.50");
  assert.equal(toNumericText(""), "");
});

test("formats powers with a sign and two decimals", () => {
  assert.deepEqual([1.5, -2, 0, -0].map(formatPower), [
    "+1.50",
    "-2.00",
    "0.00",
    "0.00",
  ]);
});
