import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import "./TopicPicker.css";

const topics = ["Обмен криптовалюты", "ВЭД", "Партнёрство", "Другой вопрос"];

export function TopicPicker() {
  const [selected, setSelected] = useState(0);
  const [highlighted, setHighlighted] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const show = () => { setHighlighted(selected); setOpen(true); };
  const choose = (index: number) => {
    setSelected(index);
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
    <div className="topic-field" ref={root} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <span id={`${id}-label`}>Тема</span>
      <input type="hidden" name="topic" value={topics[selected]} />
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
            setHighlighted(event.key === "Home" ? 0 : event.key === "End" ? topics.length - 1 :
              (current + (event.key === "ArrowDown" ? 1 : -1) + topics.length) % topics.length);
          }
        }}
      >
        <span>{topics[selected]}</span><ChevronDown size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="topic-menu" id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}>
          {topics.map((topic, index) => (
            <button type="button" role="option" id={`${id}-option-${index}`} key={topic}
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
