import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import "./TopicPicker.css";


export function FormPicker({ label, options, value, onChange }: {
  label: string; options: readonly (readonly [string, string])[];
  value: string; onChange: (value: string) => void;
}) {
  const selected = Math.max(0, options.findIndex(([key]) => key === value));
  const [highlighted, setHighlighted] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const show = () => { setHighlighted(selected); setOpen(true); };
  const choose = (index: number) => {
    onChange(options[index][0]);
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  return (
    <div className="topic-field form-picker" ref={root} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <span id={`${id}-label`}>{label}</span>
      <button
        className="topic-trigger"
        ref={trigger}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-option-${highlighted}` : undefined}
        onClick={() => open ? setOpen(false) : show()}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            if (open) { event.preventDefault(); event.stopPropagation(); setOpen(false); }
          } else if (event.key === "Tab") {
            setOpen(false);
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (open) choose(highlighted); else show();
          } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            const current = open ? highlighted : selected;
            setHighlighted(event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 :
              (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
          }
        }}
      >
        <span>{options[selected][1]}</span><ChevronDown size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="topic-menu" id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}>
          {options.map(([key, topic], index) => (
            <button type="button" role="option" id={`${id}-option-${index}`} key={key}
              aria-selected={selected === index} tabIndex={-1}
              className={highlighted === index ? "is-highlighted" : ""}
              onPointerMove={() => setHighlighted(index)}
              onClick={() => choose(index)}>
              <span>{topic}</span>{selected === index && <Check size={17} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
