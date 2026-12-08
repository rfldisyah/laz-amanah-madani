import { Head, Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    BookOpen,
    Calendar,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    Database,
    ExternalLink,
    FileCheck2,
    FileSpreadsheet,
    HandCoins,
    HelpCircle,
    History,
    LogOut,
    ShieldCheck,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import { type ComponentType, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
    PrintReportFooter,
    PrintReportHeader,
    type PrintReportMeta,
} from '@/Components/ui/PrintReportChrome';
import PwaInstallButton from '@/Components/ui/PwaInstallButton';
import ThemeToggle from '@/Components/ui/ThemeToggle';
import type { PeranPengguna, SharedPageProps } from '@/types/database';

interface DashboardLayoutProps {
    title: string;
    printMeta?: PrintReportMeta;
    children: ReactNode;
}

interface NavItem {
    id: string;
    label: string;
    href?: string;
    icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
    comingSoon?: boolean;
}

interface NavGroup {
    groupLabel: string;
    items: NavItem[];
}

const ROLE_LABELS: Record<PeranPengguna, string> = {
    admin_sistem: 'Administrator Sistem',
    verifikator: 'Tim Survei & Verifikasi',
    petugas_penghimpunan: 'Petugas Penghimpunan',
    manajer_penyaluran: 'Manajer Penyaluran',
};

function getRoleNavItems(peran: PeranPengguna): NavItem[] {
    switch (peran) {
        case 'petugas_penghimpunan':
            return [
                { id: 'muzaki', label: 'Data Muzaki', href: '/muzaki', icon: Users },
                { id: 'penghimpunan', label: 'Catat Penghimpunan', href: '/penghimpunan', icon: HandCoins },
                { id: 'draft-sk', label: 'Draft SK Penyaluran', href: '/penyaluran', icon: FileSpreadsheet },
            ];
        case 'verifikator':
            return [
                { id: 'mustahik', label: 'Mustahik & Survei', href: '/mustahik', icon: ClipboardCheck },
                { id: 'draft-sk', label: 'Draft SK Penyaluran', href: '/penyaluran', icon: FileSpreadsheet },
            ];
        case 'manajer_penyaluran':
            return [
                { id: 'otorisasi-sk', label: 'Otorisasi & Pencairan', href: '/penyaluran/otorisasi', icon: FileCheck2 },
            ];
        case 'admin_sistem':
            return [
                { id: 'muzaki', label: 'Data Muzaki', href: '/muzaki', icon: Users },
                { id: 'penghimpunan', label: 'Catat Penghimpunan', href: '/penghimpunan', icon: HandCoins },
                { id: 'mustahik', label: 'Mustahik & Survei', href: '/mustahik', icon: ClipboardCheck },
                { id: 'draft-sk', label: 'Draft SK Penyaluran', href: '/penyaluran', icon: FileSpreadsheet },
                { id: 'otorisasi-sk', label: 'Otorisasi & Pencairan', href: '/penyaluran/otorisasi', icon: FileCheck2 },
                { id: 'master', label: 'Master Data Lembaga', href: '/admin/master', icon: Database },
                { id: 'mutasi', label: 'Buku Besar Terpartisi', href: '/admin/mutasi', icon: BookOpen },
                { id: 'audit', label: 'Audit Trail', href: '/admin/audit', icon: History },
            ];
    }
}

export default function DashboardLayout({ title, printMeta, children }: DashboardLayoutProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const user = auth.user;
    const currentUrl = usePage().url;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    const navGroups = useMemo<NavGroup[]>(() => {
        const groups: NavGroup[] = [
            {
                groupLabel: 'Ringkasan',
                items: [
                    { id: 'dashboard', label: 'Ringkasan Saldo', href: '/dashboard', icon: Wallet },
                    { id: 'panduan', label: 'Panduan Sistem', href: '/dashboard/panduan', icon: HelpCircle },
                    { id: 'public-portal', label: 'Portal Publik', href: '/', icon: ExternalLink },
                ],
            },
        ];

        if (user) {
            groups.push({
                groupLabel: ROLE_LABELS[user.peran],
                items: getRoleNavItems(user.peran),
            });
        }

        return groups;
    }, [user]);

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

    const handleLogout = () => {
        router.post('/logout');
    };

    const roleLabel = user ? ROLE_LABELS[user.peran] : '';

    const renderNavItems = (isCollapsed: boolean, onNavigate?: () => void) => {
        const pathname = currentUrl.split('?')[0];

        return (
            <div className="space-y-5">
                {navGroups.map((group) => (
                    <div key={group.groupLabel}>
                        {!isCollapsed && (
                            <p className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-laz-gold/80 truncate">
                                {group.groupLabel}
                            </p>
                        )}
                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isActive = item.href
                                    ? item.href === '/dashboard' || item.href === '/penyaluran'
                                        ? pathname === item.href
                                        : pathname === item.href || pathname.startsWith(`${item.href}/`)
                                    : false;

                                if (item.comingSoon || !item.href) {
                                    return (
                                        <div
                                            key={item.id}
                                            aria-disabled="true"
                                            title={`${item.label} (Segera hadir)`}
                                            className={`flex items-center ${
                                                isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                                            } py-2 min-h-9 rounded-[var(--radius-button)] text-laz-cream/50 text-sm cursor-not-allowed`}
                                        >
                                            <span className="flex items-center gap-3 min-w-0">
                                                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                                                {!isCollapsed && <span className="truncate">{item.label}</span>}
                                            </span>
                                            {!isCollapsed && (
                                                <span className="px-2 py-0.5 rounded-[var(--radius-badge)] border border-laz-gold/25 text-[10px] font-medium uppercase tracking-wider text-laz-gold/75 shrink-0">
                                                    Segera
                                                </span>
                                            )}
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        onClick={onNavigate}
                                        aria-label={isCollapsed ? item.label : undefined}
                                        title={isCollapsed ? item.label : undefined}
                                        className={`flex items-center gap-3 ${
                                            isCollapsed ? 'justify-center px-2' : 'px-3'
                                        } py-2 min-h-9 rounded-[var(--radius-button)] text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-laz-forest-hover text-laz-surface border border-laz-gold/35'
                                                : 'text-laz-cream/85 hover:bg-laz-forest-hover/70 hover:text-laz-surface'
                                        }`}
                                    >
                                        <Icon
                                            className={`w-4 h-4 shrink-0 ${isActive ? 'text-laz-gold' : 'text-laz-cream/75'}`}
                                            aria-hidden={true}
                                        />
                                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-laz-cream text-laz-forest flex overflow-x-clip print:block print:min-h-0 print:bg-white">
            <Head title={title} />

            {/* Desktop Sidebar */}
            <aside
                aria-label="Navigasi Operasional"
                className={`hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen bg-laz-forest text-laz-cream shrink-0 border-r border-laz-gold/20 transition-[width] duration-200 print:hidden ${
                    collapsed ? 'lg:w-20' : 'lg:w-72'
                }`}
            >
                <div className="px-4 py-3.5 border-b border-laz-gold/20 flex items-center justify-between gap-2">
                    {!collapsed && (
                        <div className="flex items-center gap-3 min-w-0">
                            <img
                                src="/images/logo-laz.png"
                                alt="Logo LAZ Amanah Madani"
                                width={44}
                                height={44}
                                decoding="async"
                                className="h-11 w-11 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                                <p className="text-xs font-medium tracking-wider uppercase text-laz-gold truncate">
                                    LAZ Amanah Madani
                                </p>
                                <h1 className="mt-0.5 text-base font-semibold tracking-tight text-laz-surface truncate">
                                    Kota Pekanbaru
                                </h1>
                            </div>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        aria-label={collapsed ? 'Perluas sidebar navigasi' : 'Ciutkan sidebar navigasi'}
                        aria-expanded={!collapsed}
                        className="min-h-11 min-w-11 flex items-center justify-center rounded-[var(--radius-button)] text-laz-cream/85 hover:bg-laz-forest-hover transition-colors shrink-0"
                    >
                        {collapsed ? (
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        ) : (
                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        )}
                    </button>
                </div>

                <nav className="flex-1 px-3 pt-5 pb-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Menu Utama">
                    {renderNavItems(collapsed)}
                </nav>

                {user && (
                    <div className="p-3 border-t border-laz-gold/20">
                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Keluar Sesi"
                            title={collapsed ? 'Keluar Sesi' : undefined}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 min-h-11 rounded-[var(--radius-button)] border border-laz-gold/35 text-laz-cream hover:bg-laz-forest-hover transition-colors text-sm font-medium"
                        >
                            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                            {!collapsed && <span>Keluar Sesi</span>}
                        </button>
                    </div>
                )}
            </aside>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 bg-laz-forest/55 backdrop-blur-[1px]"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-hidden="true"
                        />
                        <motion.aside
                            aria-label="Menu Mobile"
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                            className="relative z-10 w-72 max-w-[82vw] bg-laz-forest text-laz-cream flex flex-col h-full shadow-2xl"
                        >
                            <div className="px-4 py-3.5 border-b border-laz-gold/20 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                        src="/images/logo-laz.png"
                                        alt="Logo LAZ Amanah Madani"
                                        width={36}
                                        height={36}
                                        decoding="async"
                                        className="h-9 w-9 object-contain shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-medium uppercase tracking-wider text-laz-gold truncate">
                                            LAZ Amanah Madani
                                        </p>
                                        <p className="text-sm font-semibold text-laz-surface truncate">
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
                                    className="min-h-10 min-w-10 flex items-center justify-center rounded-[var(--radius-button)] text-laz-cream hover:bg-laz-forest-hover shrink-0"
                                >
                                    <X className="w-5 h-5" aria-hidden="true" />
                                </button>
                            </div>

                            <nav className="flex-1 px-3 py-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {renderNavItems(false, () => setMobileMenuOpen(false))}
                            </nav>

                            {user && (
                                <div className="p-3.5 border-t border-laz-gold/20 space-y-2.5">
                                    <div className="px-3 py-2 rounded-[var(--radius-button)] bg-laz-forest-hover/80 border border-laz-gold/20">
                                        <p className="text-xs font-semibold text-laz-surface truncate">
                                            {user.nama_lengkap}
                                        </p>
                                        <p className="text-[11px] text-laz-gold mt-0.5 truncate">{user.jabatan}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 min-h-10 rounded-[var(--radius-button)] border border-laz-gold/35 text-laz-cream hover:bg-laz-forest-hover text-xs font-semibold"
                                    >
                                        <LogOut className="w-4 h-4" aria-hidden="true" />
                                        <span>Keluar Sesi</span>
                                    </button>
                                </div>
                            )}
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Content Column */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="print:hidden sticky top-0 z-30 bg-laz-surface/90 backdrop-blur-md border-b border-laz-gold/35 shadow-[0_1px_12px_-4px_rgba(30,59,47,0.08)] px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                        <motion.button
                            ref={menuButtonRef}
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.94 }}
                            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            aria-expanded={mobileMenuOpen}
                            className="group lg:hidden min-h-10 min-w-10 h-10 w-10 flex items-center justify-center rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-cream/50 hover:bg-laz-forest hover:border-laz-forest text-laz-forest hover:text-laz-surface transition-colors shrink-0"
                        >
                            <span className="flex flex-col items-start justify-center gap-1.5 w-4.5" aria-hidden="true">
                                <span className="block h-0.5 w-full rounded-full bg-current" />
                                <span className="block h-0.5 w-3/4 group-hover:w-full rounded-full bg-current transition-[width] duration-200" />
                                <span className="block h-0.5 w-full rounded-full bg-current" />
                            </span>
                        </motion.button>
                        <span
                            className="hidden sm:block h-7 w-1 rounded-full bg-gradient-to-b from-laz-gold to-laz-forest shrink-0"
                            aria-hidden="true"
                        />
                        <div className="min-w-0">
                            <p className="hidden sm:block text-[10px] font-semibold uppercase tracking-widest text-laz-sage truncate">
                                Portal Operasional &bull; ZISWAF
                            </p>
                            <h2 className="text-base sm:text-lg font-bold text-laz-forest truncate leading-tight">
                                {title}
                            </h2>
                        </div>
                    </div>

                    {user && (
                        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-laz-gold/35 bg-laz-cream/70 px-3 py-1.5 text-xs font-medium text-laz-forest">
                                <Calendar className="w-3.5 h-3.5 text-laz-sage" aria-hidden="true" />
                                <span>
                                    {new Intl.DateTimeFormat('id-ID', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                    }).format(new Date())}
                                </span>
                            </span>

                            <ThemeToggle />

                            <PwaInstallButton variant="topbar" />

                            <Link
                                href="/dashboard/panduan"
                                aria-label="Panduan Sistem"
                                title="Panduan Sistem"
                                className="group inline-flex h-9 sm:h-10 items-center gap-1.5 px-3 sm:px-3.5 rounded-full border border-laz-gold/50 bg-laz-gold/15 hover:bg-laz-forest hover:border-laz-forest text-xs font-semibold text-laz-forest hover:text-laz-surface transition-all"
                            >
                                <HelpCircle className="w-4 h-4 text-laz-sage group-hover:text-laz-gold transition-colors" aria-hidden="true" />
                                <span className="hidden md:inline">Panduan</span>
                            </Link>

                            <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-laz-gold/40 bg-laz-cream/75 pl-1.5 pr-3.5 py-1">
                                <div className="w-8 h-8 rounded-full bg-laz-forest text-laz-gold ring-2 ring-laz-gold/35 flex items-center justify-center shrink-0">
                                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                                </div>
                                <div className="leading-tight text-left">
                                    <p className="text-xs font-bold text-laz-forest">
                                        {user.nama_lengkap}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-laz-muted">
                                        {user.jabatan}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </header>

                <motion.main
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto print:p-0 print:max-w-none"
                >
                    {printMeta && <PrintReportHeader meta={printMeta} user={user} />}
                    {children}
                    {printMeta && <PrintReportFooter meta={printMeta} user={user} />}
                </motion.main>
            </div>
        </div>
    );
}
