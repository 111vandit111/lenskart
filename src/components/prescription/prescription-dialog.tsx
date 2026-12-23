import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ValidationResult } from "@/lib/prescription/validate-prescription";
import { cn } from "@/lib/utils";

type Outcome = "correct" | "unusual" | "incorrect";

type OutcomeContent = {
  emoji: string;
  animation: string;
  title: string;
  description: string;
  action: string;
};

const OUTCOME_CONTENT: Record<Outcome, OutcomeContent> = {
  correct: {
    emoji: "🥳",
    animation: "motion-safe:animate-bounce",
    title: "Woohoo! Everything is in range",
    description:
      "Every value is within the accepted ranges. Make sure they match your eye doctor's prescription.",
    action: "Great",
  },
  unusual: {
    emoji: "🤔",
    animation: "motion-safe:animate-sad-shake",
    title: "In range, but please double-check",
    description:
      "Some values are unusual. Compare the yellow fields with your prescription.",
    action: "Review values",
  },
  incorrect: {
    emoji: "😢",
    animation: "motion-safe:animate-sad-shake",
    title: "Oh no, something isn't right",
    description: "Fix the red fields, then check again.",
    action: "Fix values",
  },
};

const CONFETTI_EMOJI = ["🎉", "✨", "👓", "🎊"];
const CONFETTI_COUNT = 20;
const CONFETTI_DELAY_STEP_MS = 90;
const CONFETTI_DELAY_GROUPS = 7;
// Scatters the start order, so the pieces don't fall as a wave.
const CONFETTI_SCATTER = 3;

const CONFETTI = Array.from({ length: CONFETTI_COUNT }, (_, index) => ({
  id: index,
  emoji: CONFETTI_EMOJI[index % CONFETTI_EMOJI.length],
  left: `${(index / CONFETTI_COUNT) * 100}%`,
  animationDelay: `${((index * CONFETTI_SCATTER) % CONFETTI_DELAY_GROUPS) * CONFETTI_DELAY_STEP_MS}ms`,
}));

function getOutcome({ errors, warnings }: ValidationResult): Outcome {
  if (errors.length > 0) return "incorrect";
  return warnings.length > 0 ? "unusual" : "correct";
}

function Confetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl motion-reduce:hidden"
    >
      {CONFETTI.map(({ id, emoji, left, animationDelay }) => (
        <span
          key={id}
          className="absolute top-0 animate-confetti text-lg"
          style={{ left, animationDelay }}
        >
          {emoji}
        </span>
      ))}
    </div>
  );
}

type PrescriptionDialogProps = {
  result: ValidationResult;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export function PrescriptionDialog({
  result,
  isOpen,
  onOpenChange,
}: PrescriptionDialogProps) {
  const outcome = getOutcome(result);
  const { emoji, animation, title, description, action } =
    OUTCOME_CONTENT[outcome];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 text-center"
      >
        {outcome === "correct" && <Confetti />}
        <div aria-hidden="true" className={cn("pt-4 text-6xl", animation)}>
          {emoji}
        </div>
        <DialogHeader>
          <DialogTitle className="text-lg leading-snug">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogClose render={<Button className="h-11" />}>{action}</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
