"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { CheckIcon, ChevronIcon, SearchIcon } from "./icons";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
  icon?: ReactNode;
}

export interface SelectGroup {
  label?: string;
  options: SelectOption[];
}

function normalize(value: string): string {
  return value
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim()
    .toLowerCase();
}

/**
 * قائمة منسدلة مخصّصة (select-only combobox) مع دعم لوحة المفاتيح
 * والبحث الداخلي والمجموعات. تعمل بالماوس واللمس وشاشات القراءة.
 */
export function Select({
  value,
  onChange,
  options,
  groups: groupProp,
  ariaLabel,
  placeholder = "اختر…",
  searchable = false,
  searchPlaceholder = "ابحث…",
  size = "md",
  className,
  panelClassName,
  disabled = false,
  invalid = false,
  describedBy,
  id,
}: {
  value: string;
  onChange: (value: string) => void;
  options?: SelectOption[];
  groups?: SelectGroup[];
  ariaLabel: string;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  size?: "sm" | "md";
  className?: string;
  panelClassName?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const listId = `${baseId}-listbox`;

  const allGroups = useMemo<SelectGroup[]>(
    () => groupProp ?? [{ options: options ?? [] }],
    [groupProp, options],
  );

  const allOptions = useMemo(
    () => allGroups.flatMap((group) => group.options),
    [allGroups],
  );

  const selected = allOptions.find((option) => option.value === value);

  const visibleGroups = useMemo(() => {
    const needle = normalize(query);
    if (!searchable || !needle) return allGroups;
    return allGroups
      .map((group) => ({
        ...group,
        options: group.options.filter(
          (option) =>
            normalize(option.label).includes(needle) ||
            (option.hint ? normalize(option.hint).includes(needle) : false),
        ),
      }))
      .filter((group) => group.options.length > 0);
  }, [allGroups, query, searchable]);

  const visibleOptions = useMemo(
    () => visibleGroups.flatMap((group) => group.options),
    [visibleGroups],
  );

  const activeId =
    open && active >= 0 && visibleOptions[active]
      ? `${baseId}-option-${active}`
      : undefined;

  function closeAndFocus() {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  function choose(option: SelectOption) {
    onChange(option.value);
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  function openAtSelected() {
    if (disabled) return;
    const index = allOptions.findIndex((option) => option.value === value);
    setActive(index >= 0 ? index : 0);
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      if (searchable) searchRef.current?.focus();
      else listRef.current?.focus();
    });

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, searchable]);

  useEffect(() => {
    if (!open || active < 0) return;
    const element = document.getElementById(`${baseId}-option-${active}`);
    element?.scrollIntoView({ block: "nearest" });
  }, [active, baseId, open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openAtSelected();
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeAndFocus();
      return;
    }

    if (event.key === "Tab") {
      setOpen(false);
      setQuery("");
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (visibleOptions.length === 0) return;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((current) => {
        const next = current < 0 ? 0 : current + delta;
        if (next < 0) return visibleOptions.length - 1;
        if (next >= visibleOptions.length) return 0;
        return next;
      });
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActive(visibleOptions.length - 1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const option = visibleOptions[active];
      if (option) choose(option);
      return;
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn("relative", className)}
      onKeyDown={onKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? closeAndFocus() : openAtSelected())}
        className={cn(
          "flex w-full items-center justify-between gap-2 border bg-white text-start text-navy-900 shadow-[0_1px_0_rgb(16_42_67/0.03)] transition-all duration-150",
          size === "sm"
            ? "h-10 rounded-lg px-3 text-[12.5px]"
            : "h-11 rounded-lg px-3.5 text-[13px]",
          open
            ? "border-gold-400 ring-4 ring-gold-500/10"
            : invalid
              ? "border-red-300 hover:border-red-400"
              : "border-line hover:border-gold-300",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span className={cn("truncate", selected ? "font-medium" : "text-muted")}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronIcon
          className={cn(
            "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
            open ? "rotate-[90deg] text-gold-700" : "rotate-[-90deg]",
          )}
        />
      </button>

      {open ? (
        <div
          className={cn(
            "absolute inset-x-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-lift animate-dropdown",
            panelClassName,
          )}
        >
          {searchable ? (
            <div className="relative mb-1">
              <SearchIcon className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                role="combobox"
                aria-label={searchPlaceholder}
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-expanded
                aria-controls={listId}
                aria-activedescendant={activeId}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-line bg-cream/60 ps-8 pe-2.5 text-[12px] text-navy-900 placeholder:text-muted/70 focus:border-gold-400 focus:bg-white focus:outline-none"
              />
            </div>
          ) : null}

          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel}
            aria-activedescendant={!searchable ? activeId : undefined}
            tabIndex={-1}
            className="scroll-thin max-h-[min(19rem,52vh)] overflow-y-auto overscroll-contain focus:outline-none"
          >
            {visibleOptions.length === 0 ? (
              <p className="px-3 py-6 text-center text-[12px] text-muted">
                لا توجد نتائج مطابقة
              </p>
            ) : (
              visibleGroups.map((group, groupIndex) => (
                <div
                  key={group.label ?? groupIndex}
                  role="group"
                  aria-label={group.label}
                  className={cn(groupIndex > 0 && "mt-1 border-t border-line/70 pt-1")}
                >
                  {group.label ? (
                    <p className="px-2.5 pb-1 pt-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-muted/80">
                      {group.label}
                    </p>
                  ) : null}
                  {group.options.map((option) => {
                    const index = visibleOptions.indexOf(option);
                    const isSelected = option.value === value;
                    const isActive = index === active;
                    return (
                      <div
                        key={option.value}
                        id={`${baseId}-option-${index}`}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActive(index)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose(option)}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-[12.5px] transition-colors duration-100",
                          isActive ? "bg-cream text-navy-900" : "text-navy-800",
                          isSelected && "bg-gold-100/70 font-semibold text-navy-900",
                          isSelected && isActive && "bg-gold-100",
                        )}
                      >
                        {option.icon ? (
                          <span className="shrink-0 text-muted">{option.icon}</span>
                        ) : null}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{option.label}</span>
                          {option.hint ? (
                            <span className="mt-0.5 block truncate text-[10.5px] font-normal text-muted">
                              {option.hint}
                            </span>
                          ) : null}
                        </span>
                        {isSelected ? (
                          <CheckIcon className="h-3.5 w-3.5 shrink-0 text-gold-700" />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
