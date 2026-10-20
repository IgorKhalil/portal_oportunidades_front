import { IconCheck } from "@tabler/icons-react";

import { cn } from "@/lib/utils";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={`${step}-${index}`}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-3 md:flex-col md:text-center"
          >
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                done && "border-primary bg-primary text-primary-foreground",
                active && "border-[hsl(var(--ufma-crimson))] bg-card text-foreground ring-4 ring-primary/30",
                !done && !active && "border-border text-muted-foreground",
              )}
            >
              {done ? <IconCheck size={18} aria-hidden="true" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-sm",
                active ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
