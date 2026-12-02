import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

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
    searchable?: boolean;
    searchPlaceholder?: string;
    className?: string;
}

export default function CustomSelect({
    value,
    onChange,
    options,
    ariaLabel,
    placeholder = 'Pilih…',
    disabled = false,
    searchable = false,
    searchPlaceholder = 'Cari…',
    className = '',
}: CustomSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selected = options.find((opt) => opt.value === value);

    const filteredOptions = useMemo(() => {
        if (!searchable || query.trim() === '') {
            return options;
        }
        const keyword = query.trim().toLowerCase();
        return options.filter((opt) => opt.label.toLowerCase().includes(keyword));
    }, [options, query, searchable]);

    useEffect(() => {
        if (!open) {
            setQuery('');
            return;
        }
        if (searchable) {
            const timer = window.setTimeout(() => {
                searchInputRef.current?.focus();
            }, 30);
            return () => window.clearTimeout(timer);
        }
    }, [open, searchable]);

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
                    <motion.div
                        initial={{ opacity: 0, y: -4, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 z-50 mt-1.5 min-w-full w-max max-w-[min(24rem,calc(100vw-2rem))] rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface shadow-lg overflow-hidden"
                    >
                        {searchable && (
                            <div className="p-1.5 border-b border-laz-gold/25 bg-laz-surface">
                                <div className="relative">
                                    <Search
                                        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-laz-muted"
                                        aria-hidden="true"
                                    />
                                    <input
                                        ref={searchInputRef}
                                        type="search"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder={searchPlaceholder}
                                        aria-label={searchPlaceholder}
                                        className="w-full rounded-lg border border-laz-gold/40 bg-laz-cream/50 py-1.5 pl-8 pr-2.5 text-xs sm:text-sm text-laz-forest placeholder:text-laz-muted/70 focus:border-laz-forest focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}
                        <ul
                            role="listbox"
                            aria-label={ariaLabel}
                            className="max-h-60 overflow-y-auto p-1"
                        >
                            {filteredOptions.length === 0 ? (
                                <li className="px-3 py-3 text-center text-xs text-laz-muted">
                                    Tidak ada hasil cocok.
                                </li>
                            ) : (
                                filteredOptions.map((opt) => {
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
                                })
                            )}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
