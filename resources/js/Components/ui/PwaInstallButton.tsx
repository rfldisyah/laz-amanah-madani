import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaInstallButtonProps {
    variant?: 'navbar' | 'footer' | 'mobile' | 'topbar';
    className?: string;
}

function isStandaloneMode(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
}

function isIosDevice(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function PwaInstallButton({
    variant = 'navbar',
    className = '',
}: PwaInstallButtonProps) {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [installed, setInstalled] = useState<boolean>(() => isStandaloneMode());
    const [guideOpen, setGuideOpen] = useState(false);

    useEffect(() => {
        if (isStandaloneMode()) {
            setInstalled(true);
            return;
        }

        const handleBeforeInstall = (event: Event) => {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
            setInstalled(true);
            setGuideOpen(false);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    if (installed) {
        return null;
    }

    const handleClick = async () => {
        if (deferredPrompt) {
            await deferredPrompt.prompt();
            const choice = await deferredPrompt.userChoice;
            if (choice.outcome === 'accepted') {
                setDeferredPrompt(null);
            }
            return;
        }
        setGuideOpen(true);
    };

    const buttonClasses: Record<NonNullable<PwaInstallButtonProps['variant']>, string> = {
        navbar: 'hidden sm:inline-flex min-h-10 items-center gap-1.5 px-3 py-2 rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/15 hover:bg-laz-forest hover:border-laz-forest text-laz-forest hover:text-laz-surface text-xs font-semibold transition-all whitespace-nowrap shrink-0',
        topbar: 'inline-flex h-9 sm:h-10 items-center gap-1.5 px-3 sm:px-3.5 rounded-full border border-laz-gold/50 bg-laz-gold/15 hover:bg-laz-forest hover:border-laz-forest text-xs font-semibold text-laz-forest hover:text-laz-surface transition-all shrink-0',
        mobile: 'w-full min-h-11 px-4 py-2.5 rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-gold/20 hover:bg-laz-gold/30 text-laz-forest text-xs font-semibold flex items-center justify-center gap-2 transition-colors',
        footer: 'inline-flex items-center gap-2 rounded-[var(--radius-button)] border border-laz-gold/45 bg-laz-forest-hover/80 hover:bg-laz-gold hover:text-laz-forest px-3.5 py-2 text-xs font-semibold text-laz-gold transition-colors',
    };

    const isIos = isIosDevice();
    const isHttps =
        typeof window !== 'undefined' &&
        (window.location.protocol === 'https:' || window.location.hostname === 'localhost');

    return (
        <>
            <button
                type="button"
                onClick={() => void handleClick()}
                aria-label="Pasang Aplikasi LAZ Amanah"
                title="Pasang Aplikasi ke Perangkat"
                className={`${buttonClasses[variant]} ${className}`}
            >
                {variant === 'topbar' ? (
                    <>
                        <Download className="w-4 h-4 text-laz-sage group-hover:text-laz-gold transition-colors shrink-0" aria-hidden="true" />
                        <span className="hidden md:inline">Pasang App</span>
                    </>
                ) : (
                    <>
                        <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Pasang Aplikasi</span>
                    </>
                )}
            </button>

            {typeof document !== 'undefined' &&
                createPortal(
                    <AnimatePresence>
                        {guideOpen && (
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="pwa-install-guide-title"
                                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                            >
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setGuideOpen(false)}
                                    className="fixed inset-0 bg-laz-forest/60 backdrop-blur-[1px]"
                                />

                                <motion.div
                                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.96, y: 8 }}
                                    transition={{ duration: 0.18 }}
                                    className="relative z-10 w-full max-w-md rounded-[var(--radius-card)] border border-laz-gold/45 bg-laz-surface p-5 sm:p-6 text-laz-forest shadow-2xl space-y-4"
                                >
                                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-laz-gold/25">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-laz-forest text-laz-gold flex items-center justify-center shrink-0">
                                                <Smartphone className="w-4 h-4" aria-hidden="true" />
                                            </div>
                                            <div>
                                                <h3 id="pwa-install-guide-title" className="text-base font-bold text-laz-forest">
                                                    Pasang Aplikasi &ldquo;LAZ Amanah&rdquo;
                                                </h3>
                                                <p className="text-xs text-laz-muted">
                                                    Akses lebih cepat langsung dari layar utama perangkat Anda.
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setGuideOpen(false)}
                                            aria-label="Tutup panduan pasang aplikasi"
                                            className="min-h-10 min-w-10 flex items-center justify-center rounded-[var(--radius-button)] text-laz-muted hover:bg-laz-cream hover:text-laz-forest"
                                        >
                                            <X className="w-4 h-4" aria-hidden="true" />
                                        </button>
                                    </div>

                                    {isIos ? (
                                        <ol className="space-y-2.5 text-xs sm:text-sm text-laz-muted list-decimal list-inside">
                                            <li>
                                                Ketuk tombol <strong className="text-laz-forest inline-flex items-center gap-1"><Share className="w-3.5 h-3.5" aria-hidden="true" /> Bagikan (Share)</strong> di bilah bawah Safari.
                                            </li>
                                            <li>
                                                Pilih menu <strong className="text-laz-forest">&ldquo;Tambah ke Layar Utama&rdquo;</strong> (<em>Add to Home Screen</em>), lalu ketuk <strong className="text-laz-forest">Tambah</strong>.
                                            </li>
                                        </ol>
                                    ) : (
                                        <ol className="space-y-2.5 text-xs sm:text-sm text-laz-muted list-decimal list-inside">
                                            <li>
                                                Buka menu browser (<strong className="text-laz-forest">&#8942;</strong> di pojok kanan atas Chrome/Edge).
                                            </li>
                                            <li>
                                                Pilih <strong className="text-laz-forest">&ldquo;Pasang aplikasi&rdquo;</strong> / <strong className="text-laz-forest">&ldquo;Tambahkan ke layar utama&rdquo;</strong>.
                                            </li>
                                            <li>
                                                Jika di bilah alamat muncul tombol <strong className="text-laz-forest">&ldquo;Open in app&rdquo;</strong>, artinya aplikasi sudah terpasang di perangkat ini.
                                            </li>
                                        </ol>
                                    )}

                                    {!isHttps && (
                                        <p className="rounded-lg border border-laz-warning/35 bg-laz-warning/10 px-3 py-2 text-[11px] text-laz-warning leading-relaxed">
                                            Catatan: Prompt instalasi otomatis 1-klik aktif saat situs diakses melalui protokol aman <strong>HTTPS</strong>.
                                        </p>
                                    )}

                                    <div className="pt-1 flex justify-end">
                                        <button
                                            type="button"
                                            onClick={() => setGuideOpen(false)}
                                            className="min-h-10 px-4 py-2 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover text-laz-surface text-xs sm:text-sm font-semibold"
                                        >
                                            Mengerti
                                        </button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>,
                    document.body,
                )}
        </>
    );
}
