import * as React from "react";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";

export type ClarificationField = {
  id: string;
  label: string;
  required?: boolean;
} & (
  | { type: "text"; placeholder?: string }
  | { type: "choice"; options: readonly { value: string; label: string }[] }
);
export type ClarificationAnswers = Readonly<Record<string, string>>;
export type ClarificationLabels = { submit: string; pending: string; required: string; missing: string };

export interface AgentClarificationCardProps {
  title: string;
  description?: string;
  fields: readonly ClarificationField[];
  value?: ClarificationAnswers;
  defaultValue?: ClarificationAnswers;
  onValueChange?: (answers: ClarificationAnswers) => void;
  onSubmit: (answers: ClarificationAnswers) => void;
  pending?: boolean;
  labels?: Partial<ClarificationLabels>;
}

export function AgentClarificationCard({
  title, description, fields, value, defaultValue = {}, onValueChange, onSubmit, pending = false, labels,
}: AgentClarificationCardProps) {
  const id = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const [invalid, setInvalid] = React.useState<string>();
  const answers = value ?? internal;
  const text = { submit: "Continue run", pending: "Continuing…", required: "Required", missing: "Provide an answer to continue.", ...labels };

  function update(field: string, answer: string) {
    const next = { ...answers, [field]: answer };
    if (value === undefined) setInternal(next);
    if (field === invalid) setInvalid(undefined);
    onValueChange?.(next);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const result = Object.fromEntries(fields.map((field) => {
      const answer = answers[field.id] ?? "";
      const validChoice = field.type === "choice" && field.options.some((option) => option.value === answer);
      return [field.id, field.type === "text" ? answer.trim() : validChoice ? answer : ""];
    }));
    const missing = fields.find((field) => field.required && !result[field.id]);
    if (missing) {
      setInvalid(missing.id);
      const controls = event.currentTarget.elements.namedItem(id + missing.id);
      const first = controls instanceof RadioNodeList ? controls.item(0) : controls;
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setInvalid(undefined);
    onSubmit(result);
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={id} className="w-full max-w-[400px] min-w-0 rounded-2xl bg-card p-4 text-card-foreground shadow-xs">
      <header className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted">
          <MessageCircleQuestion aria-hidden="true" className="size-4 text-muted-foreground" />
        </span>
        <div className="min-w-0">
          <h3 id={id} className="break-words text-sm font-semibold">{title}</h3>
          {description && <p className="mt-1 break-words text-xs leading-relaxed text-muted-foreground">{description}</p>}
        </div>
      </header>
      <fieldset disabled={pending} className="mt-3 min-w-0 space-y-3">
        {fields.map((field) => {
          const name = id + field.id;
          const label = <>{field.label}{field.required && <span className="sr-only"> ({text.required})</span>}</>;
          const error = invalid === field.id;
          return (
            <div key={field.id} className="min-w-0">
              {field.type === "choice" ? (
                <fieldset className="min-w-0">
                  <legend className="text-xs font-medium">{label}</legend>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {field.options.map((option) => (
                      <label key={option.value} className="min-w-0 cursor-pointer">
                        <input
                          type="radio"
                          name={name}
                          checked={answers[field.id] === option.value}
                          required={field.required}
                          aria-invalid={error || undefined}
                          aria-describedby={error ? `${name}-error` : undefined}
                          onChange={() => update(field.id, option.value)}
                          className="peer sr-only"
                        />
                        <span className="inline-flex min-h-8 max-w-full items-center rounded-full bg-muted/55 px-3.5 py-1 text-[13px] leading-snug transition-colors hover:bg-muted peer-checked:bg-foreground/12 peer-checked:font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-default motion-reduce:transition-none">
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <>
                  <label htmlFor={name} className="block text-xs font-medium">{label}</label>
                  <input
                    id={name}
                    name={name}
                    required={field.required}
                    aria-invalid={error || undefined}
                    aria-describedby={error ? `${name}-error` : undefined}
                    value={answers[field.id] ?? ""}
                    onChange={(event) => update(field.id, event.target.value)}
                    placeholder={field.placeholder}
                    className="mt-1.5 h-9 w-full rounded-xl bg-muted/55 px-3 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </>
              )}
              {error && <p id={`${name}-error`} role="alert" className="mt-1.5 text-xs text-rose-700 dark:text-rose-400">{text.missing}</p>}
            </div>
          );
        })}
      </fieldset>
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {pending ? text.pending : text.submit}
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
        </button>
      </div>
    </form>
  );
}
