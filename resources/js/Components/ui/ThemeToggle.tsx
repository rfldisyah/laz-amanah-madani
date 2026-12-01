import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
    if (typeof document === 'undefined') {
        return 'light';
    }
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function ThemeToggle({ className = '' }: { className?: string }) {
    const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

    useEffect(() => {
        setTheme(getInitialTheme());
    }, []);

    const toggleTheme = () => {
        const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        document.documentElement.classList.toggle('dark', next === 'dark');
        try {
            localStorage.setItem('laz-theme', next);
        } catch {
            // Ignore storage errors in restricted environments
        }
    };

    const isDark = theme === 'dark';

    return (
        <motion.button
            type="button"
            onClick={toggleTheme}
            whileTap={{ scale: 0.94 }}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
            className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-laz-gold/45 bg-laz-surface hover:bg-laz-cream text-laz-forest transition-colors shrink-0 ${className}`}
        >
            {isDark ? (
                <Sun className="w-4 h-4 text-laz-gold" aria-hidden="true" />
            ) : (
                <Moon className="w-4 h-4 text-laz-forest" aria-hidden="true" />
            )}
        </motion.button>
    );
}
