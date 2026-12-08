import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import type Lenis from 'lenis';
import { ArrowUp, ChevronDown, ChevronRight, Clock, LayoutDashboard, LogIn, Mail, MapPin, MessageCircle, X } from 'lucide-react';
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import PwaInstallButton from '@/Components/ui/PwaInstallButton';
import ThemeToggle from '@/Components/ui/ThemeToggle';
import { LAZ_KONTAK } from '@/lib/kontak';
import type { SharedPageProps } from '@/types/database';

interface PublicLayoutProps {
    title: string;
    children: ReactNode;
}

const SCROLL_ANCHORS = [
    '#profil',
    '#visi-misi',
    '#program',
    '#rekening',
    '#kalkulator',
    '#panduan',
    '#landasan',
    '#transparansi',
    '#kontak',
] as const;

type NavHref = (typeof SCROLL_ANCHORS)[number];
type DropdownKey = 'profil' | 'layanan' | 'panduan';

interface SubLinkItem {
    href: NavHref;
    label: string;
    desc: string;
}

const FLAT_NAV_LINKS: { href: NavHref; label: string }[] = [
    { href: '#profil', label: 'Profil Lembaga' },
    { href: '#visi-misi', label: 'Visi & Misi' },
    { href: '#program', label: 'Program' },
    { href: '#rekening', label: 'Rekening Resmi' },
    { href: '#kalkulator', label: 'Kalkulator Zakat' },
    { href: '#panduan', label: 'Tata Cara' },
    { href: '#landasan', label: 'Dasar Hukum' },
    { href: '#transparansi', label: 'Transparansi Dana' },
    { href: '#kontak', label: 'Hubungi Kami' },
];

const DROPDOWN_MENUS: Record<
    DropdownKey,
    { label: string; anchors: readonly NavHref[]; items: SubLinkItem[] }
> = {
    profil: {
        label: 'Profil',
        anchors: ['#profil', '#visi-misi'],
        items: [
            {
                href: '#profil',
                label: 'Profil Lembaga',
                desc: 'Amanah pengelolaan ZISWAF Kota Pekanbaru',
            },
            {
                href: '#visi-misi',
                label: 'Visi & Misi',
                desc: 'Arah gerak, misi layanan, dan wilayah kerja',
            },
        ],
    },
    layanan: {
        label: 'Layanan',
        anchors: ['#rekening', '#kalkulator', '#kontak'],
        items: [
            {
                href: '#rekening',
                label: 'Rekening Resmi',
                desc: 'Rekening terpisah Zakat, Infak & Wakaf',
            },
            {
                href: '#kalkulator',
                label: 'Kalkulator Zakat',
                desc: 'Hitung kewajiban zakat penghasilan & maal',
            },
            {
                href: '#kontak',
                label: 'Hubungi Kami',
                desc: 'Tanya langsung via WA',
            },
        ],
    },
    panduan: {
        label: 'Panduan',
        anchors: ['#panduan', '#landasan'],
        items: [
            {
                href: '#panduan',
                label: 'Tata Cara & FAQ',
                desc: 'Langkah menunaikan ZISWAF & pertanyaan umum',
            },
            {
                href: '#landasan',
                label: 'Dasar Hukum & Syariah',
                desc: 'Landasan Al-Qur’an, UUD 1945, dan UU No. 23/2011',
            },
        ],
    },
};

export default function PublicLayout({ title, children }: PublicLayoutProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
    const [activeSection, setActiveSection] = useState<NavHref | null>(null);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const lenisRef = useRef<Lenis | null>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const navRef = useRef<HTMLElement>(null);
    const scrollLockUntilRef = useRef<number>(0);

    useEffect(() => {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
        if (prefersReducedMotion || !hasFinePointer) {
            return;
        }

        let lenis: Lenis | null = null;
        let tick: ((time: number) => void) | null = null;
        let gsapInstance: typeof import('gsap').default | null = null;
        let cancelled = false;

        const initLenis = async () => {
            if (cancelled) return;
            const [{ default: LenisCtor }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
                import('lenis'),
                import('gsap'),
                import('gsap/ScrollTrigger'),
            ]);
            if (cancelled) return;

            gsap.registerPlugin(ScrollTrigger);
            gsapInstance = gsap;

            lenis = new LenisCtor({
                lerp: 0.08,
                smoothWheel: true,
            });
            lenisRef.current = lenis;
            lenis.on('scroll', ScrollTrigger.update);

            tick = (time: number) => {
                lenis?.raf(time * 1000);
            };
            gsap.ticker.add(tick);
            gsap.ticker.lagSmoothing(0);
        };

        const idleId =
            typeof window.requestIdleCallback === 'function'
                ? window.requestIdleCallback(() => {
                      void initLenis();
                  }, { timeout: 600 })
                : window.setTimeout(() => {
                      void initLenis();
                  }, 120);

        return () => {
            cancelled = true;
            if (typeof window.cancelIdleCallback === 'function' && typeof window.requestIdleCallback === 'function') {
                window.cancelIdleCallback(idleId);
            } else {
                window.clearTimeout(idleId);
            }
            if (tick && gsapInstance) {
                gsapInstance.ticker.remove(tick);
            }
            lenis?.destroy();
            lenisRef.current = null;
        };
    }, []);

    useEffect(() => {
        const updateScrollState = () => {
            const scrollY = window.scrollY;
            setShowBackToTop(scrollY > 320);

            if (Date.now() < scrollLockUntilRef.current) {
                return;
            }

            if (scrollY < 180) {
                setActiveSection(null);
                return;
            }

            const nearBottom =
                window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
            if (nearBottom) {
                setActiveSection('#transparansi');
                return;
            }

            const activationLine = Math.min(280, window.innerHeight * 0.35);
            let current: NavHref | null = null;
            for (const href of SCROLL_ANCHORS) {
                const el = document.querySelector(href);
                if (el instanceof HTMLElement && el.getBoundingClientRect().top <= activationLine) {
                    current = href;
                }
            }
            setActiveSection(current);
        };

        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        return () => window.removeEventListener('scroll', updateScrollState);
    }, []);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
                menuButtonRef.current?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen]);

    useEffect(() => {
        if (!openDropdown) return;

        const handleOutside = (event: globalThis.MouseEvent) => {
            if (navRef.current && !navRef.current.contains(event.target as Node)) {
                setOpenDropdown(null);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpenDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEscape);
        };
    }, [openDropdown]);

    const scrollToTarget = (href: string) => {
        const target = document.querySelector(href);
        if (!(target instanceof HTMLElement)) {
            return;
        }

        if (SCROLL_ANCHORS.some((anchor) => anchor === href)) {
            scrollLockUntilRef.current = Date.now() + 750;
            setActiveSection(href as NavHref);
        }

        if (lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: 0 });
        } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleAnchorClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
        event.preventDefault();
        setMobileMenuOpen(false);
        scrollToTarget(href);
    };

    const handleMainClick = (event: MouseEvent<HTMLElement>) => {
        const target = event.target;
        if (!(target instanceof Element)) {
            return;
        }

        const anchor = target.closest('a[href^="#"]');
        if (!(anchor instanceof HTMLAnchorElement)) {
            return;
        }

        const href = anchor.getAttribute('href');
        if (href && href.length > 1) {
            event.preventDefault();
            scrollToTarget(href);
        }
    };

    const handleScrollTop = () => {
        setActiveSection(null);
        if (lenisRef.current) {
            lenisRef.current.scrollTo(0);
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const renderDropdown = (key: DropdownKey) => {
        const menu = DROPDOWN_MENUS[key];
        const isOpen = openDropdown === key;
        const isGroupActive =
            activeSection !== null && menu.anchors.includes(activeSection);

        return (
            <div key={key} className="relative">
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown((prev) => (prev === key ? null : key))}
                    className={`relative inline-flex items-center gap-1 text-sm font-medium transition-colors py-2 ${
                        isGroupActive || isOpen
                            ? 'text-laz-forest font-semibold'
                            : 'text-laz-forest/80 hover:text-laz-forest'
                    }`}
                >
                    <span>{menu.label}</span>
                    <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                    />
                    {isGroupActive && (
                        <motion.span
                            layoutId="public-nav-underline"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-laz-forest"
                        />
                    )}
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            role="menu"
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.15 }}
                            className="absolute left-1/2 -translate-x-1/2 mt-2 w-64 rounded-[var(--radius-card)] border border-laz-gold/45 bg-laz-surface p-1.5 shadow-xl z-50"
                        >
                            {menu.items.map((sub) => {
                                const isSubActive = activeSection === sub.href;
                                return (
                                    <a
                                        key={sub.href}
                                        role="menuitem"
                                        href={sub.href}
                                        onClick={(e) => {
                                            setOpenDropdown(null);
                                            handleAnchorClick(e, sub.href);
                                        }}
                                        className={`block rounded-[var(--radius-button)] px-3.5 py-2.5 transition-colors border ${
                                            isSubActive
                                                ? 'bg-laz-sage/20 border-laz-sage/40 text-laz-forest'
                                                : 'border-transparent text-laz-forest hover:bg-laz-sage/12 hover:border-laz-sage/25'
                                        }`}
                                    >
                                        <p className="text-xs font-semibold">{sub.label}</p>
                                        <p className="mt-0.5 text-[11px] leading-snug text-laz-muted">
                                            {sub.desc}
                                        </p>
                                    </a>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    const renderNavLink = (href: NavHref, label: string) => {
        const isActive = activeSection === href;
        return (
            <a
                key={href}
                href={href}
                onClick={(e) => {
                    setOpenDropdown(null);
                    handleAnchorClick(e, href);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative text-sm font-medium transition-colors py-2 ${
                    isActive
                        ? 'text-laz-forest font-semibold'
                        : 'text-laz-forest/80 hover:text-laz-forest'
                }`}
            >
                {label}
                {isActive && (
                    <motion.span
                        layoutId="public-nav-underline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-laz-forest"
                    />
                )}
            </a>
        );
    };

    return (
        <div className="min-h-screen bg-laz-cream text-laz-forest flex flex-col overflow-x-clip">
            <Head title={title} />

            <header className="sticky top-0 z-40 bg-laz-cream border-b border-laz-gold/35 shadow-[0_1px_10px_-4px_rgba(30,59,47,0.08)]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3 sm:gap-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 sm:gap-3 focus-visible:outline-2 focus-visible:outline-laz-forest rounded-sm min-w-0"
                    >
                        <img
                            src="/images/logo-laz.png"
                            alt="Logo LAZ Amanah Madani"
                            width={48}
                            height={48}
                            decoding="async"
                            className="h-10 w-10 sm:h-12 sm:w-12 object-contain shrink-0"
                        />
                        <div className="flex flex-col leading-tight min-w-0">
                            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage truncate">
                                LAZ Amanah Madani
                            </span>
                            <span className="text-sm sm:text-lg font-bold tracking-tight text-laz-forest truncate">
                                Kota Pekanbaru
                            </span>
                        </div>
                    </Link>

                    <nav ref={navRef} aria-label="Navigasi Publik" className="hidden md:flex items-center gap-7 lg:gap-8">
                        {renderDropdown('profil')}
                        {renderNavLink('#program', 'Program')}
                        {renderDropdown('layanan')}
                        {renderDropdown('panduan')}
                        {renderNavLink('#transparansi', 'Transparansi Dana')}
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <ThemeToggle />

                        <PwaInstallButton variant="navbar" />

                        <Link
                            href={auth.user ? '/dashboard' : '/login'}
                            className="hidden sm:inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover text-laz-surface text-sm font-semibold shadow-sm transition-colors"
                        >
                            {auth.user ? (
                                <LayoutDashboard className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                            ) : (
                                <LogIn className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                            )}
                            <span>{auth.user ? 'Buka Dashboard' : 'Portal Staf'}</span>
                        </Link>

                        <motion.button
                            ref={menuButtonRef}
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.94 }}
                            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            aria-expanded={mobileMenuOpen}
                            className="group md:hidden min-h-10 min-w-10 h-10 w-10 flex items-center justify-center rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface hover:bg-laz-forest hover:border-laz-forest text-laz-forest hover:text-laz-surface shadow-xs transition-colors duration-200"
                        >
                            <span className="flex flex-col items-end justify-center gap-1.5 w-4.5" aria-hidden="true">
                                <motion.span
                                    animate={
                                        mobileMenuOpen
                                            ? { rotate: 45, y: 7, width: '100%' }
                                            : { rotate: 0, y: 0, width: '100%' }
                                    }
                                    transition={{ duration: 0.2 }}
                                    className="block h-0.5 rounded-full bg-current"
                                />
                                <motion.span
                                    animate={
                                        mobileMenuOpen
                                            ? { opacity: 0, scaleX: 0 }
                                            : { opacity: 1, scaleX: 1 }
                                    }
                                    transition={{ duration: 0.15 }}
                                    className="block h-0.5 w-3/4 group-hover:w-full rounded-full bg-current transition-[width] duration-200"
                                />
                                <motion.span
                                    animate={
                                        mobileMenuOpen
                                            ? { rotate: -45, y: -7, width: '100%' }
                                            : { rotate: 0, y: 0, width: '100%' }
                                    }
                                    transition={{ duration: 0.2 }}
                                    className="block h-0.5 rounded-full bg-current"
                                />
                            </span>
                        </motion.button>
                    </div>
                </div>
            </header>

            <AnimatePresence>
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-50 md:hidden flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-laz-forest/50 backdrop-blur-[1px]"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-hidden="true"
                        />
                        <motion.aside
                            aria-label="Menu Mobile"
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                            className="relative z-10 w-72 max-w-[82vw] bg-laz-surface h-full p-5 flex flex-col border-l border-laz-gold/30 shadow-2xl"
                        >
                            <div className="flex items-center justify-between gap-3 pb-4 border-b border-laz-gold/25">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                        src="/images/logo-laz.png"
                                        alt="Logo LAZ Amanah Madani"
                                        width={36}
                                        height={36}
                                        decoding="async"
                                        className="h-9 w-9 object-contain shrink-0"
                                    />
                                    <div className="leading-tight min-w-0">
                                        <p className="text-[10px] font-semibold uppercase tracking-widest text-laz-sage truncate">
                                            LAZ Amanah Madani
                                        </p>
                                        <p className="text-sm font-bold text-laz-forest truncate">
                                            Kota Pekanbaru
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobileMenuOpen(false);
                                        menuButtonRef.current?.focus();
                                    }}
                                    aria-label="Tutup menu navigasi"
                                    className="min-h-10 min-w-10 flex items-center justify-center rounded-[var(--radius-button)] text-laz-forest hover:bg-laz-cream shrink-0"
                                >
                                    <X className="w-5 h-5" aria-hidden="true" />
                                </button>
                            </div>

                            <p className="mt-5 px-2 text-[11px] font-semibold uppercase tracking-widest text-laz-muted">
                                Menu Utama
                            </p>

                            <nav className="mt-2 flex flex-col gap-1.5">
                                {FLAT_NAV_LINKS.map((item) => {
                                    const isActive = activeSection === item.href;
                                    return (
                                        <a
                                            key={item.href}
                                            href={item.href}
                                            onClick={(e) => handleAnchorClick(e, item.href)}
                                            className={`min-h-11 px-3.5 flex items-center justify-between rounded-[var(--radius-button)] text-sm transition-colors ${
                                                isActive
                                                    ? 'bg-laz-cream text-laz-forest font-semibold border border-laz-gold/40'
                                                    : 'text-laz-forest/90 font-medium hover:bg-laz-cream/60'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            <ChevronRight
                                                className={`w-4 h-4 ${
                                                    isActive ? 'text-laz-forest' : 'text-laz-muted/60'
                                                }`}
                                                aria-hidden="true"
                                            />
                                        </a>
                                    );
                                })}
                            </nav>

                            <div className="mt-auto pt-5 border-t border-laz-gold/25 space-y-3">
                                <PwaInstallButton variant="mobile" />
                                <p className="text-[11px] text-laz-muted text-center">
                                    Akses khusus petugas &amp; pimpinan lembaga
                                </p>
                                <Link
                                    href={auth.user ? '/dashboard' : '/login'}
                                    className="w-full min-h-11 flex items-center justify-center gap-2 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover text-laz-surface text-sm font-semibold shadow-sm transition-colors"
                                >
                                    {auth.user ? (
                                        <LayoutDashboard className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                                    ) : (
                                        <LogIn className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                                    )}
                                    <span>{auth.user ? 'Buka Dashboard' : 'Portal Staf Internal'}</span>
                                </Link>
                            </div>
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            <main className="flex-1" onClick={handleMainClick}>
                {children}
            </main>

            {/* Floating Action Stack: WhatsApp & Back to Top */}
            <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5">
                <a
                    href={LAZ_KONTAK.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Tanya via WhatsApp (${LAZ_KONTAK.pic})`}
                    title={`Tanya via WhatsApp (${LAZ_KONTAK.pic})`}
                    className="group inline-flex h-11 px-3 sm:h-12 sm:px-3.5 items-center justify-center rounded-full bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-500/40 shadow-lg transition-colors duration-200"
                >
                    <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline-block max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold opacity-0 ml-0 transition-[max-width,opacity,margin] duration-300 ease-out group-hover:ml-2 group-hover:max-w-[7.5rem] group-hover:opacity-100">
                        Tanya via WA
                    </span>
                </a>

                <AnimatePresence>
                    {showBackToTop && (
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, y: 12, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            onClick={handleScrollTop}
                            aria-label="Kembali ke atas"
                            title="Kembali ke atas"
                            className="min-h-11 min-w-11 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-laz-forest hover:bg-laz-forest-hover text-laz-surface border border-laz-gold/40 shadow-lg flex items-center justify-center transition-colors"
                        >
                            <ArrowUp className="w-5 h-5" aria-hidden="true" />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>

            <footer className="bg-laz-forest text-laz-cream border-t border-laz-gold/25">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
                        <div className="lg:col-span-5 flex items-start gap-3.5">
                            <img
                                src="/images/logo-laz.png"
                                alt="Logo LAZ Amanah Madani"
                                width={56}
                                height={56}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 sm:h-14 sm:w-14 object-contain shrink-0"
                            />
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-laz-gold">
                                    LAZ Amanah Madani Kota Pekanbaru
                                </p>
                                <p className="mt-1.5 text-xs sm:text-sm text-laz-cream/80 max-w-md leading-relaxed">
                                    Pengelolaan dana Zakat, Infak, Sedekah, dan Wakaf dengan pemisahan rekening akad syariah serta pelaporan publik yang menjaga martabat mustahik.
                                </p>
                                <div className="mt-4">
                                    <PwaInstallButton variant="footer" />
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-3 space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-laz-gold">
                                Navigasi
                            </p>
                            <nav
                                aria-label="Navigasi Footer"
                                className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm"
                            >
                                {FLAT_NAV_LINKS.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={(e) => handleAnchorClick(e, item.href)}
                                        className="text-laz-cream/85 hover:text-laz-gold transition-colors py-0.5"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                                <Link
                                    href={auth.user ? '/dashboard' : '/login'}
                                    className="text-laz-gold hover:text-laz-cream transition-colors font-semibold py-0.5"
                                >
                                    {auth.user ? 'Dashboard Staf' : 'Login Staf'}
                                </Link>
                            </nav>
                        </div>

                        <div className="lg:col-span-4 space-y-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-laz-gold">
                                Kontak &amp; Layanan
                            </p>
                            <ul className="space-y-2 text-xs text-laz-cream/85">
                                <li className="flex items-start gap-2">
                                    <MapPin className="w-3.5 h-3.5 text-laz-gold mt-0.5 shrink-0" aria-hidden="true" />
                                    <span>{LAZ_KONTAK.alamat}</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <Clock className="w-3.5 h-3.5 text-laz-gold mt-0.5 shrink-0" aria-hidden="true" />
                                    <span>{LAZ_KONTAK.jamLayanan}</span>
                                </li>
                                <li className="flex items-start gap-2">
                                    <Mail className="w-3.5 h-3.5 text-laz-gold mt-0.5 shrink-0" aria-hidden="true" />
                                    <a
                                        href={`mailto:${LAZ_KONTAK.email}`}
                                        className="hover:text-laz-gold transition-colors"
                                    >
                                        {LAZ_KONTAK.email}
                                    </a>
                                </li>
                            </ul>
                            <a
                                href={LAZ_KONTAK.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-[var(--radius-button)] bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                            >
                                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>WA {LAZ_KONTAK.teleponDisplay} ({LAZ_KONTAK.pic})</span>
                            </a>
                        </div>
                    </div>

                    <div className="mt-8 pt-5 border-t border-laz-gold/20 pr-16 sm:pr-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] sm:text-xs text-laz-cream/65">
                        <p>Layanan ZISWAF Kota Pekanbaru, Riau</p>
                        <p>&copy; {new Date().getFullYear()} LAZ Amanah Madani Kota Pekanbaru</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
