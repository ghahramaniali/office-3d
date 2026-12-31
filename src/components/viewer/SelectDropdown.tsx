"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./SelectDropdown.module.css";

export interface SelectDropdownOption {
  value: string;
  label: string;
  hint?: string;
  suffix?: string;
}

interface SelectDropdownProps {
  id: string;
  value: string;
  placeholder: string;
  options: SelectDropdownOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
}

export function SelectDropdown({
  id,
  value,
  placeholder,
  options,
  disabled = false,
  onChange,
}: SelectDropdownProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placement, setPlacement] = useState<"down" | "up">("down");

  const selected = options.find((option) => option.value === value) ?? null;
  const selectedIndex = options.findIndex((option) => option.value === value);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  const openMenu = () => {
    if (disabled) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setPlacement(spaceBelow < 220 && rect.top > spaceBelow ? "up" : "down");
    }
    setOpen(true);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const closeMenu = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const choose = (nextValue: string) => {
    onChange(nextValue);
    closeMenu();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        const option = options[activeIndex];
        if (option) choose(option.value);
      } else {
        setActiveIndex((index) => Math.min(options.length - 1, Math.max(0, index) + 1));
      }
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      setActiveIndex((index) => Math.max(0, (index < 0 ? options.length : index) - 1));
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
    }
  };

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""} ${
          selected ? "" : styles.placeholder
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className={styles.triggerText}>
          <span className={styles.triggerLabel}>
            {selected?.label ?? placeholder}
          </span>
          {selected?.hint && <span className={styles.hint}>{selected.hint}</span>}
          {selected?.suffix && <span className={styles.suffix}>{selected.suffix}</span>}
        </span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {open && (
        <ul
          id={listId}
          className={`${styles.menu} ${placement === "up" ? styles.menuUp : ""}`}
          role="listbox"
          aria-labelledby={id}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li key={option.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.option} ${isSelected ? styles.optionSelected : ""} ${
                    isActive ? styles.optionActive : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => choose(option.value)}
                >
                  <span className={styles.optionText}>
                    <span className={styles.optionLabel}>{option.label}</span>
                    {option.hint && <span className={styles.hint}>{option.hint}</span>}
                  </span>
                  {option.suffix && <span className={styles.suffix}>{option.suffix}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
