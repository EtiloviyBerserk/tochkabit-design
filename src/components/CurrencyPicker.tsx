import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { ASSETS, ALL_CURRENCY_CHOICES as CURRENCY_CHOICES } from "../market";
import type { CurrencyChoice } from "../market";
import { AssetIcon } from "./AssetIcon";
import "./CurrencyPicker.css";
const same = (a: CurrencyChoice, b: CurrencyChoice) =>
  a.asset === b.asset && a.network === b.network;
export function CurrencyPicker({
  label,
  value,
  excluded,
  onChange,
}: {
  label: string;
  value: CurrencyChoice;
  excluded: CurrencyChoice;
  onChange: (choice: CurrencyChoice) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const focusItem = (index: number) =>
    requestAnimationFrame(() => items.current[index]?.focus());
  const show = () => {
    setOpen(true);
    focusItem(CURRENCY_CHOICES.findIndex((c) => same(c, value)));
  };
  return (
    <span
      className="currency-picker"
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="currency-trigger"
        aria-label={`${label}: ${value.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
      >
        <AssetIcon asset={value.asset} />
        <span>
          <strong>{value.asset}</strong>
          <small>{value.networkLabel}</small>
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <span
          id={id}
          className="currency-menu"
          role="menu"
          aria-label={label}
          onKeyDown={(e) => {
            const current = items.current.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              trigger.current?.focus();
              return;
            }
            if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
              e.preventDefault();
              const enabled = CURRENCY_CHOICES.map((c, i) =>
                same(c, excluded) ? -1 : i,
              ).filter((i) => i >= 0);
              const position = enabled.indexOf(current);
              let next =
                e.key === "Home"
                  ? enabled[0]
                  : e.key === "End"
                    ? enabled.at(-1)!
                    : enabled[
                        (position +
                          (e.key === "ArrowDown" ? 1 : -1) +
                          enabled.length) %
                          enabled.length
                      ];
              focusItem(next);
            }
          }}
        >
          <span className="currency-menu-title">Криптовалюты и рубли</span>
          {CURRENCY_CHOICES.map((choice, index) => (
            <button
              key={`${choice.asset}-${choice.network}`}
              ref={(element) => {
                items.current[index] = element;
              }}
              type="button"
              data-fiat={choice.asset === "RUB"}
              role="menuitemradio"
              aria-checked={same(choice, value)}
              disabled={same(choice, excluded)}
              tabIndex={-1}
              onClick={() => {
                onChange(choice);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <AssetIcon asset={choice.asset} />
              <span>
                <strong>{choice.label}</strong>
                <small>
                  {ASSETS[choice.asset].name}
                  {choice.asset === "USDT"
                    ? choice.network === "TRC20"
                      ? " · TRON"
                      : " · Ethereum"
                    : ""}
                </small>
              </span>
              {same(choice, value) && <Check size={17} />}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
