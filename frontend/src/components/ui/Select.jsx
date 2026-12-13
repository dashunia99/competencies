import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function Select({
  id,
  value,
  options,
  onChange,
  placeholder = 'Выберите значение',
  disabled = false,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const selectedValue = value == null ? '' : String(value);
  const selectedOption = options.find((option) => String(option.value) === selectedValue);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-options` : undefined}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setIsOpen(true);
          }
          if (event.key === 'Escape') setIsOpen(false);
        }}
        className={`flex h-10 w-full items-center justify-between gap-3 rounded-lg border border-[#CBD2DE] bg-white px-3 text-left text-sm text-[#23252A] outline-none transition hover:border-[#AEB7C5] focus-visible:border-[#E60B7B] focus-visible:ring-2 focus-visible:ring-[#FCE4EF] disabled:cursor-not-allowed disabled:bg-[#F8F9FB] disabled:text-[#98A2B3] ${className}`}
      >
        <span className={selectedOption ? 'truncate' : 'truncate text-[#7B8492]'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[#667085] transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          id={`${id}-options`}
          role="listbox"
          aria-labelledby={id}
          className="mt-1 max-h-56 overflow-y-auto rounded-lg border border-[#E5E9F0] bg-white p-1.5 shadow-[0_8px_24px_rgba(16,24,40,0.12)]"
        >
          {options.map((option) => {
            const optionValue = String(option.value);
            const selected = optionValue === selectedValue;
            return (
              <button
                key={optionValue}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
                className={`flex min-h-8 w-full items-center justify-between gap-3 rounded-md px-3 py-1.5 text-left text-[13px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6B4D3] ${
                  selected ? 'bg-[#FFF2F8] text-[#BE075E]' : 'text-[#414957] hover:bg-[#F7F8FA]'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {selected && <Check className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
