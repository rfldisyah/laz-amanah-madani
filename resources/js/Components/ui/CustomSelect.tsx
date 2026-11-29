import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface SelectOption {
    value: string;
    label: string;
}

interface CustomSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    ariaLabel: string;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export default function CustomSelect({
    value,
    onChange,
    options,
    ariaLabel,
    placeholder = 'Pilih…',
    disabled = false,
    className = '',
}: CustomSelectProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selected = options.find((opt) => opt.value === value);

    useEffect(() => {
        if (!open) return;

        const handleOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEscape);
        };
    }, [open]);

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => !disabled && setOpen((prev) => !prev)}
                className="w-full min-h-10 sm:min-h-11 px-3.5 py-2 rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-cream/40 hover:bg-laz-cream/70 disabled:opacity-60 disabled:cursor-not-allowed text-xs sm:text-sm font-medium text-laz-forest flex items-center justify-between gap-2 focus:border-laz-forest focus:outline-none transition-colors"
            >
                <span className={`truncate ${!selected ? 'text-laz-muted' : ''}`}>
                    {selected?.label ?? placeholder}
                </span>
                <ChevronDown
                    className={`w-4 h-4 text-laz-muted shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180 text-laz-forest' : ''
                    }`}
                    aria-hidden="true"
                />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.ul
                        role="listbox"
                        aria-label={ariaLabel}
                        initial={{ opacity: 0, y: -4, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 z-50 mt-1.5 max-h-60 min-w-full w-max max-w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface p-1 shadow-lg"
                    >
                        {options.map((opt) => {
                            const isSelected = opt.value === value;
                            return (
                                <li key={opt.value} role="option" aria-selected={isSelected}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onChange(opt.value);
                                            setOpen(false);
                                        }}
                                        className={`w-full px-3 py-2 rounded-lg text-left text-xs sm:text-sm flex items-center justify-between gap-2.5 transition-colors ${
                                            isSelected
                                                ? 'bg-laz-forest text-laz-surface font-semibold'
                                                : 'text-laz-forest hover:bg-laz-cream'
                                        }`}
                                    >
                                        <span className="leading-snug">{opt.label}</span>
                                        {isSelected && (
                                            <Check
                                                className="w-3.5 h-3.5 text-laz-gold shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </motion.ul>
                )}
            </AnimatePresence>
        </div>
    );
}
