'use client';

import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export type DropdownOption = { value: string; label: string };

export function Dropdown({ label, value, options, onChange, id, name, placeholder, invalid, describedBy }: {
  label?: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedIndex = options.findIndex(option => option.value === value);
  const current = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const host = trigger.closest('form, .ops-form-card, .gx-form');
      const limit = host ? Math.min(window.innerHeight, host.getBoundingClientRect().bottom) : window.innerHeight;
      const room = Math.min(window.innerHeight * 0.56, 340) + 24;
      const below = limit - rect.bottom;
      const above = rect.top;
      setUp(below < room && above > below);
    }
    const items = listRef.current?.querySelectorAll<HTMLElement>('[role="option"]');
    items?.[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      if (open) {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
      return;
    }
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(index => Math.min(options.length - 1, index + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(index => Math.max(0, index - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive(options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(active);
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }

  return (
    <div
      className={'ops-select' + (open ? ' is-open' : '') + (up ? ' is-up' : '') + (invalid ? ' is-invalid' : '')}
      ref={rootRef}
      onKeyDown={onKeyDown}
    >
      {label && <span className="ops-select-label" id={`${baseId}-label`}>{label}</span>}
      <button
        type="button"
        className="ops-select-trigger"
        id={baseId}
        ref={triggerRef}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? `${baseId}-label ${baseId}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => setOpen(state => !state)}
      >
        <span className={'ops-select-value' + (current ? '' : ' is-placeholder')}>{current?.label ?? placeholder ?? ''}</span>
        <ChevronDown className="ops-select-chevron" size={18} aria-hidden="true" />
      </button>
      {name && <input type="hidden" name={name} value={value} />}
      {open && (
        <ul className="ops-select-panel" role="listbox" ref={listRef} aria-labelledby={label ? `${baseId}-label` : undefined}>
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className={'ops-select-option' + (option.value === value ? ' is-on' : '') + (index === active ? ' is-active' : '')}
              onPointerDown={event => event.preventDefault()}
              onPointerEnter={() => setActive(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.value === value && <Check size={16} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
