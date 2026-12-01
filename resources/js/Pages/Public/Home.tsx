import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, Calculator, Calendar, ChevronDown, Clock, Eye, HandHeart, Landmark, Mail, MapPin, MessageCircle, Phone, ReceiptText, ShieldCheck, X } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';

const DistribusiAsnafChart = lazy(() => import('@/Components/zakat/DistribusiAsnafChart'));
const KalkulatorZakat = lazy(() => import('@/Components/zakat/KalkulatorZakat'));
const LandasanHukumCards = lazy(() => import('@/Components/zakat/LandasanHukumCards'));
const RekeningDirectory = lazy(() => import('@/Components/zakat/RekeningDirectory'));
const TabelTransparansiPublik = lazy(() => import('@/Components/zakat/TabelTransparansiPublik'));

function SectionFallback({ minHeight = 'min-h-[240px]' }: { minHeight?: string }) {
    return (
        <div
            aria-hidden="true"
            className={`${minHeight} w-full rounded-[var(--radius-card)] border border-laz-gold/25 bg-laz-surface/60 animate-pulse`}
        />
    );
}
import { formatRupiah, formatTanggalId, KATEGORI_BADGE_STYLES, KATEGORI_INDUK_LABELS } from '@/lib/formatters';
import { LAZ_KONTAK } from '@/lib/kontak';
import type {
    JenisDana,
    LaporanPublikZis,
    PorsiAsnaf,
    Program,
    RekapIndukDana,
    RekeningLembaga,
} from '@/types/database';

type ProgramAktifRow = Program & {
    jenis_dana?: Pick<JenisDana, 'id_jenis_dana' | 'kode_dana' | 'nama_dana' | 'kategori_induk'>;
};

interface HomeProps {
    rekapDana: RekapIndukDana[];
    porsiAsnaf: PorsiAsnaf[];
    laporanPublik: LaporanPublikZis[];
    rekeningResmi: RekeningLembaga[];
    programAktif: ProgramAktifRow[];
}

const DONOR_STEPS = [
    {
        step: '01',
        title: 'Hitung Kewajiban Zakat',
        desc: 'Gunakan Kalkulator Zakat untuk menghitung Zakat Penghasilan atau Maal sesuai nisab 85 gram emas.',
        href: '#kalkulator',
        cta: 'Buka Kalkulator',
        icon: Calculator,
    },
    {
        step: '02',
        title: 'Pilih Rekening Resmi Sesuai Akad',
        desc: 'Salin nomor rekening BSI atau BRK Syariah berdasarkan akad Zakat, Infak/Sedekah, atau Wakaf.',
        href: '#rekening',
        cta: 'Lihat Rekening',
        icon: Landmark,
    },
    {
        step: '03',
        title: 'Setor & Terima Kuitansi Resmi',
        desc: 'Lakukan transfer atau setoran di gerai LAZ Amanah Madani untuk dicatat ke kantong dana resmi.',
        href: '#rekening',
        cta: 'Salurkan Sekarang',
        icon: ReceiptText,
    },
    {
        step: '04',
        title: 'Pantau Penyaluran Real-Time',
        desc: 'Periksa grafik distribusi 8 Asnaf dan riwayat penyaluran pada Portal Transparansi Publik.',
        href: '#transparansi',
        cta: 'Cek Transparansi',
        icon: Eye,
    },
] as const;

const FAQ_ITEMS = [
    {
        q: 'Mengapa nomor rekening dipisah antara Zakat, Infak/Sedekah, dan Wakaf?',
        a: 'Sesuai ketentuan syariah, dana Zakat hanya boleh disalurkan kepada 8 golongan asnaf yang berhak, sedangkan Infak/Sedekah dan Wakaf memiliki peruntukan akad masing-masing agar tidak bercampur.',
    },
    {
        q: 'Apa yang dimaksud dengan batas kuota Hak Amil maksimal 12,5%?',
        a: 'LAZ Amanah Madani membatasi alokasi operasional Amil maksimal 12,5% dari total penghimpunan zakat agar porsi terbesar tetap diterima oleh mustahik yang membutuhkan.',
    },
    {
        q: 'Mengapa NIK dan nama mustahik pada tabel transparansi disamarkan?',
        a: 'Penyamaran sebagian karakter NIK dan nama dilakukan untuk melindungi privasi dan menjaga martabat penerima bantuan, sembari tetap menampilkan bukti penyaluran secara terbuka.',
    },
    {
        q: 'Bagaimana cara menyalurkan dana atau meminta bukti kuitansi resmi?',
        a: 'Anda dapat mentransfer ke salah satu rekening resmi pada direktori di atas atau datang langsung ke kantor layanan LAZ Amanah Madani Kota Pekanbaru untuk pencatatan dan penerbitan kuitansi resmi.',
    },
] as const;

export default function Home({
    rekapDana,
    porsiAsnaf,
    laporanPublik,
    rekeningResmi,
    programAktif,
}: HomeProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [salurkanModalOpen, setSalurkanModalOpen] = useState(false);
    const [programModalOpen, setProgramModalOpen] = useState(false);
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

    const impactStats = useMemo(() => {
        const totalPenerima = porsiAsnaf.reduce((sum, item) => sum + Number(item.jumlah_penerima || 0), 0);
        const totalKantong = rekapDana.reduce((sum, item) => sum + Number(item.jumlah_kantong_dana || 0), 0);
        return {
            totalPenerima,
            totalProgram: programAktif.length,
            totalKantong,
        };
    }, [porsiAsnaf, programAktif.length, rekapDana]);

    const totals = useMemo(() => {
        return rekapDana.reduce(
            (acc, row) => ({
                terhimpun: acc.terhimpun + (Number(row.total_terhimpun) || 0),
                tersalurkan: acc.tersalurkan + (Number(row.total_tersalurkan) || 0),
                saldo: acc.saldo + (Number(row.saldo_tersedia) || 0),
            }),
            { terhimpun: 0, tersalurkan: 0, saldo: 0 },
        );
    }, [rekapDana]);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        let cancelled = false;
        let ctx: { revert: () => void } | null = null;

        const initAnimations = async () => {
            const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
                import('gsap'),
                import('gsap/ScrollTrigger'),
            ]);
            if (cancelled || !containerRef.current) return;

            gsap.registerPlugin(ScrollTrigger);
            ctx = gsap.context(() => {
                gsap.utils.toArray<HTMLElement>('.gsap-scroll-section').forEach((section) => {
                    const items = section.querySelectorAll('.gsap-scroll-item');
                    if (items.length === 0) return;

                    gsap.from(items, {
                        y: 16,
                        opacity: 0,
                        duration: 0.5,
                        stagger: 0.08,
                        ease: 'power2.out',
                        clearProps: 'transform,opacity',
                        scrollTrigger: {
                            trigger: section,
                            start: 'top 90%',
                            once: true,
                        },
                    });
                });
            }, containerRef);
        };

        const idleId =
            typeof window.requestIdleCallback === 'function'
                ? window.requestIdleCallback(() => {
                      void initAnimations();
                  }, { timeout: 500 })
                : window.setTimeout(() => {
                      void initAnimations();
                  }, 150);

        return () => {
            cancelled = true;
            if (typeof window.cancelIdleCallback === 'function' && typeof window.requestIdleCallback === 'function') {
                window.cancelIdleCallback(idleId);
            } else {
                window.clearTimeout(idleId);
            }
            ctx?.revert();
        };
    }, []);

    useEffect(() => {
        if (!salurkanModalOpen && !programModalOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setSalurkanModalOpen(false);
                setProgramModalOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [salurkanModalOpen, programModalOpen]);

    const renderProgramCard = (prog: ProgramAktifRow) => (
        <article
            key={prog.id_program}
            className="gsap-program-card rounded-[var(--radius-card)] border border-laz-gold/35 bg-laz-cream/40 p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-laz-gold/60"
        >
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-laz-muted">
                        {prog.kode_program}
                    </span>
                    {prog.jenis_dana && (
                        <span
                            className={`px-2.5 py-0.5 rounded-full border text-xs font-semibold whitespace-nowrap ${KATEGORI_BADGE_STYLES[prog.jenis_dana.kategori_induk]}`}
                        >
                            {KATEGORI_INDUK_LABELS[prog.jenis_dana.kategori_induk]}
                        </span>
                    )}
                </div>

                <h3 className="text-base font-bold text-laz-forest leading-snug">
                    {prog.nama_program}
                </h3>

                {prog.jenis_dana && (
                    <p className="text-xs text-laz-muted">
                        Sumber Dana: {prog.jenis_dana.nama_dana}
                    </p>
                )}
            </div>

            <div className="pt-4 border-t border-laz-gold/25 space-y-4">
                <div className="flex items-center justify-between gap-3 text-xs">
                    <div>
                        <p className="text-laz-muted">Target Penghimpunan</p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-laz-forest">
                            {formatRupiah(prog.target_dana)}
                        </p>
                    </div>
                    <div className="text-right text-laz-muted inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{formatTanggalId(prog.tgl_mulai)}</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setProgramModalOpen(false);
                        setSalurkanModalOpen(true);
                    }}
                    className="w-full min-h-10 sm:min-h-11 inline-flex items-center justify-center gap-2 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover text-laz-surface text-xs font-semibold transition-colors"
                >
                    <HandHeart className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                    <span>Salurkan ke Program Ini</span>
                </button>
            </div>
        </article>
    );

    return (
        <PublicLayout title="Portal Publik">
            <div ref={containerRef}>
                {/* Hero Section (Profil Lembaga) */}
                <section id="profil" className="scroll-mt-16 sm:scroll-mt-18 relative overflow-hidden pt-6 pb-10 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20 border-b border-laz-gold/30 bg-[radial-gradient(ellipse_at_top_right,_rgba(200,180,138,0.18),_transparent_60%)]">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-start lg:items-center">
                        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
                            <div className="gsap-hero-item inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-laz-gold/50 bg-laz-surface/90 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-laz-forest shadow-xs">
                                <ShieldCheck className="w-3.5 h-3.5 text-laz-sage shrink-0" aria-hidden="true" />
                                <span>Lembaga Amil Zakat &bull; Kota Pekanbaru</span>
                            </div>

                            <h1 className="gsap-hero-item text-3xl sm:text-4xl lg:text-[3.35rem] font-bold tracking-tight text-laz-forest leading-[1.15]">
                                Amanah Pengelolaan{' '}
                                <span className="font-serif italic font-semibold text-laz-sage pr-1.5 sm:pr-2">
                                    Zakat, Infak, dan Wakaf
                                </span>{' '}
                                Kota Pekanbaru.
                            </h1>
                            <p className="gsap-hero-item text-xs sm:text-lg text-laz-muted max-w-2xl leading-relaxed">
                                Setiap rupiah terhimpun dicatat pada rekening terpisah sesuai akad syariah, diawasi batas maksimal hak Amil 12,5%, dan disalurkan kepada 8 golongan Asnaf yang terverifikasi.
                            </p>

                            <div className="gsap-hero-item flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSalurkanModalOpen(true)}
                                    className="w-full sm:w-auto min-h-10 sm:min-h-11 px-4 sm:px-6 py-2.5 sm:py-3 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover text-laz-surface font-semibold text-xs sm:text-sm transition-colors text-center shadow-sm"
                                >
                                    Salurkan Zakat &amp; Infak
                                </button>
                                <a
                                    href="#transparansi"
                                    className="w-full sm:w-auto min-h-10 sm:min-h-11 px-4 sm:px-6 py-2.5 sm:py-3 rounded-[var(--radius-button)] bg-laz-surface hover:bg-laz-cream border border-laz-gold/60 text-laz-forest font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
                                >
                                    <span>Cek Laporan Transparansi</span>
                                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                                </a>
                            </div>

                            <div className="gsap-hero-item pt-1 sm:pt-2 flex flex-wrap justify-center sm:justify-start gap-1.5 sm:grid sm:grid-cols-3 sm:gap-3 text-[10px] sm:text-xs text-laz-forest/90">
                                <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full sm:rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-surface/80 px-2.5 py-1.5 sm:px-3 sm:py-2">
                                    <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">Rekening Terpisah Akad</span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full sm:rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-surface/80 px-2.5 py-1.5 sm:px-3 sm:py-2">
                                    <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-laz-gold shrink-0" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">Kuota Hak Amil &le; 12,5%</span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full sm:rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-surface/80 px-2.5 py-1.5 sm:px-3 sm:py-2">
                                    <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-laz-forest shrink-0" aria-hidden="true" />
                                    <span className="font-medium whitespace-nowrap">Transparansi 8 Asnaf</span>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-5 gsap-hero-item bg-laz-forest text-laz-cream rounded-[var(--radius-card)] border border-laz-gold/40 p-5 sm:p-8 shadow-xl space-y-5 sm:space-y-6">
                            <div className="pb-4 border-b border-laz-gold/25">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-laz-gold">
                                        Ringkasan Kas Lembaga
                                    </p>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-laz-forest-hover border border-laz-gold/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-laz-gold">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                        Real-Time
                                    </span>
                                </div>
                                <p className="mt-2 sm:mt-2.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-laz-surface">
                                    {formatRupiah(totals.saldo)}
                                </p>
                                <p className="mt-1 text-xs text-laz-cream/75">
                                    Total saldo tersedia lintas akad (Zakat, Infak &amp; Sedekah, Wakaf)
                                </p>
                            </div>

                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div className="p-3.5 sm:p-4 rounded-[var(--radius-button)] bg-laz-forest-hover/85 border border-laz-gold/25">
                                    <dt className="text-xs text-laz-cream/75">Total Terhimpun</dt>
                                    <dd className="mt-1 text-base font-bold font-mono tabular-nums text-laz-gold">
                                        {formatRupiah(totals.terhimpun)}
                                    </dd>
                                </div>
                                <div className="p-3.5 sm:p-4 rounded-[var(--radius-button)] bg-laz-forest-hover/85 border border-laz-gold/25">
                                    <dt className="text-xs text-laz-cream/75">Total Tersalurkan</dt>
                                    <dd className="mt-1 text-base font-bold font-mono tabular-nums text-laz-surface">
                                        {formatRupiah(totals.tersalurkan)}
                                    </dd>
                                </div>
                            </dl>

                            {(() => {
                                const rasioSalur =
                                    totals.terhimpun > 0
                                        ? Math.min(100, Math.round((totals.tersalurkan / totals.terhimpun) * 100))
                                        : 0;
                                return (
                                    <div className="pt-1 space-y-1.5">
                                        <div className="flex items-center justify-between text-[11px] text-laz-cream/80">
                                            <span>Rasio Penyaluran terhadap Penghimpunan</span>
                                            <span className="font-mono font-semibold text-laz-gold">
                                                {rasioSalur}%
                                            </span>
                                        </div>
                                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-laz-forest-hover">
                                            <div
                                                className="h-full rounded-full bg-laz-gold transition-all duration-500"
                                                style={{ width: `${rasioSalur}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </section>

                {/* Visi & Misi Lembaga */}
                <section id="visi-misi" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-surface border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Profil &amp; Arah Lembaga
                            </p>
                            <h2 className="mt-1.5 sm:mt-2 text-xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Visi &amp; Misi LAZ Amanah Madani
                            </h2>
                            <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-laz-muted">
                                Berkhidmat di Kota Pekanbaru dan Riau dalam menghimpun serta mendayagunakan dana ZISWAF secara amanah dan transparan.
                            </p>
                        </div>

                        <div className="gsap-scroll-item grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                            <article className="lg:col-span-5 rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-forest text-laz-cream p-5 sm:p-7 flex flex-col justify-between gap-5">
                                <div className="space-y-3">
                                    <span className="inline-flex items-center rounded-full bg-laz-forest-hover border border-laz-gold/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-laz-gold">
                                        Visi Lembaga
                                    </span>
                                    <p className="text-base sm:text-lg font-semibold leading-relaxed text-laz-surface">
                                        &ldquo;Menjadi lembaga amil zakat terpercaya di Kota Pekanbaru yang mengelola dana ZISWAF secara amanah, profesional, dan berdampak nyata bagi kemandirian mustahik.&rdquo;
                                    </p>
                                </div>
                                <p className="pt-3 border-t border-laz-gold/25 text-xs text-laz-cream/80">
                                    Wilayah Layanan: Kota Pekanbaru &amp; Provinsi Riau
                                </p>
                            </article>

                            <article className="lg:col-span-7 rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-cream/55 p-5 sm:p-7 space-y-4">
                                <span className="inline-flex items-center rounded-full bg-laz-surface border border-laz-gold/40 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-laz-sage">
                                    Misi Utama
                                </span>
                                <ul className="space-y-3 text-xs sm:text-sm text-laz-forest">
                                    <li className="rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <p className="font-semibold">1. Pemisahan Rekening &amp; Kepatuhan Akad</p>
                                        <p className="mt-1 text-laz-muted leading-relaxed">
                                            Menjaga akuntabilitas penghimpunan dengan memisahkan rekening Zakat, Infak/Sedekah, dan Wakaf sesuai syariat Islam.
                                        </p>
                                    </li>
                                    <li className="rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <p className="font-semibold">2. Penyaluran Tepat Sasaran &amp; Terverifikasi</p>
                                        <p className="mt-1 text-laz-muted leading-relaxed">
                                            Menyalurkan bantuan kepada 8 golongan Asnaf melalui survei lapangan yang terukur serta pembatasan hak Amil maksimal 12,5%.
                                        </p>
                                    </li>
                                    <li className="rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <p className="font-semibold">3. Transparansi Publik yang Bermartabat</p>
                                        <p className="mt-1 text-laz-muted leading-relaxed">
                                            Menyajikan laporan saldo dan distribusi dana secara terbuka sambil menjaga privasi dan kehormatan penerima manfaat.
                                        </p>
                                    </li>
                                </ul>
                            </article>
                        </div>
                    </div>
                </section>

                {/* Rekapitulasi per Akad */}
                <section className="gsap-scroll-section py-8 sm:py-12 lg:py-14 bg-laz-surface border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Pemisahan Dana Berdasarkan Akad
                            </h2>
                            <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-laz-muted">
                                Setiap pilar akad dikelola secara terpisah sesuai syariah. Berikut ringkasan posisi saldo aktif lembaga secara real-time.
                            </p>
                        </div>

                        <div className="gsap-scroll-item gsap-rekap-grid grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                            {rekapDana.map((item) => (
                                <article
                                    key={item.kategori_induk}
                                    className="gsap-rekap-card bg-laz-cream/55 rounded-[var(--radius-card)] border border-laz-gold/40 p-6 space-y-4"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-[var(--radius-badge)] border text-xs sm:text-sm font-bold ${KATEGORI_BADGE_STYLES[item.kategori_induk]}`}
                                        >
                                            {KATEGORI_INDUK_LABELS[item.kategori_induk]}
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-[var(--radius-badge)] bg-laz-surface border border-laz-gold/40 text-xs font-mono tabular-nums text-laz-muted">
                                            {item.jumlah_kantong_dana} kantong
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-laz-muted">Saldo Tersedia</p>
                                        <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-laz-forest">
                                            {formatRupiah(item.saldo_tersedia)}
                                        </p>
                                    </div>

                                    <dl className="pt-3 border-t border-laz-gold/25 grid grid-cols-2 gap-3 text-xs">
                                        <div>
                                            <dt className="text-laz-muted">Terhimpun</dt>
                                            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-laz-sage">
                                                {formatRupiah(item.total_terhimpun)}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-laz-muted">Tersalurkan</dt>
                                            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-laz-forest">
                                                {formatRupiah(item.total_tersalurkan)}
                                            </dd>
                                        </div>
                                    </dl>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Etalase Program Penyaluran Aktif */}
                <section id="program" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-surface border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
                        <div className="gsap-scroll-item flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
                            <div className="max-w-2xl">
                                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                    Program Pemberdayaan &amp; Sosial
                                </p>
                                <h2 className="mt-1.5 sm:mt-2 text-xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                    Program Penyaluran Aktif
                                </h2>
                                <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-laz-muted">
                                    Seluruh program aktif terikat langsung pada kantong dana dan akad masing-masing di Kota Pekanbaru dan Riau.
                                </p>
                            </div>

                            <div className="grid grid-cols-3 gap-2 sm:gap-4 w-full lg:w-auto shrink-0">
                                <div className="rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-cream/60 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
                                    <p className="font-mono text-base sm:text-xl font-bold text-laz-forest">
                                        {impactStats.totalPenerima}
                                    </p>
                                    <p className="text-[10px] sm:text-[11px] font-medium text-laz-muted">Penerima</p>
                                </div>
                                <div className="rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-cream/60 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
                                    <p className="font-mono text-base sm:text-xl font-bold text-laz-forest">
                                        {impactStats.totalProgram}
                                    </p>
                                    <p className="text-[10px] sm:text-[11px] font-medium text-laz-muted">Program Aktif</p>
                                </div>
                                <div className="rounded-[var(--radius-button)] border border-laz-gold/35 bg-laz-cream/60 px-2.5 py-2.5 sm:px-4 sm:py-3 text-center">
                                    <p className="font-mono text-base sm:text-xl font-bold text-laz-forest">
                                        {impactStats.totalKantong}
                                    </p>
                                    <p className="text-[10px] sm:text-[11px] font-medium text-laz-muted">Kantong Dana</p>
                                </div>
                            </div>
                        </div>

                        <div className="gsap-scroll-item gsap-program-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {programAktif.slice(0, 3).map(renderProgramCard)}
                        </div>

                        {programAktif.length > 3 && (
                            <div className="flex justify-center pt-1 sm:pt-2">
                                <button
                                    type="button"
                                    onClick={() => setProgramModalOpen(true)}
                                    className="w-full sm:w-auto min-h-10 sm:min-h-11 px-5 py-2 rounded-[var(--radius-button)] border border-laz-gold/60 bg-laz-cream/70 hover:bg-laz-cream text-laz-forest text-xs sm:text-sm font-semibold transition-colors"
                                >
                                    Lihat Semua Program ({programAktif.length})
                                </button>
                            </div>
                        )}
                    </div>
                </section>

                {/* Direktori Rekening Resmi */}
                <section id="rekening" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Direktori Resmi
                            </p>
                            <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Direktori Rekening Resmi Lembaga
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Pastikan transfer hanya ditujukan ke nomor rekening resmi atas nama LAZ Amanah Madani sesuai jenis akad dana Anda.
                            </p>
                        </div>

                        <div className="gsap-scroll-item">
                            <Suspense fallback={<SectionFallback minHeight="min-h-[280px]" />}>
                                <RekeningDirectory rekeningResmi={rekeningResmi} />
                            </Suspense>
                        </div>
                    </div>
                </section>

                {/* Kalkulator Zakat */}
                <section id="kalkulator" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-surface border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Simulasi Kewajiban
                            </p>
                            <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Kalkulator Zakat Interaktif
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Hitung perkiraan kewajiban Zakat Penghasilan atau Zakat Maal dengan nisab setara 85 gram emas sebelum menyalurkan ke rekening Zakat resmi.
                            </p>
                        </div>

                        <div className="gsap-scroll-item">
                            <Suspense fallback={<SectionFallback minHeight="min-h-[340px]" />}>
                                <KalkulatorZakat onOpenSalurkan={() => setSalurkanModalOpen(true)} />
                            </Suspense>
                        </div>
                    </div>
                </section>

                {/* Panduan & Tata Cara Donatur */}
                <section id="panduan" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-cream border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Panduan Muzaki &amp; Donatur
                            </p>
                            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Tata Cara Menunaikan ZISWAF
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Empat langkah sederhana untuk menunaikan zakat, infak, sedekah, atau wakaf sekaligus memantau penyalurannya secara transparan.
                            </p>
                        </div>

                        <div className="gsap-scroll-item gsap-step-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {DONOR_STEPS.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.step}
                                        className="gsap-step-card bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/35 p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-mono text-xs font-bold tracking-wider text-laz-sage bg-laz-cream px-2.5 py-1 rounded-full border border-laz-gold/30">
                                                    LANGKAH {item.step}
                                                </span>
                                                <Icon className="w-5 h-5 text-laz-forest" aria-hidden="true" />
                                            </div>
                                            <h3 className="mt-4 text-base font-bold text-laz-forest">
                                                {item.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-relaxed text-laz-muted">
                                                {item.desc}
                                            </p>
                                        </div>

                                        {item.step === '03' ? (
                                            <button
                                                type="button"
                                                onClick={() => setSalurkanModalOpen(true)}
                                                className="inline-flex min-h-10 sm:min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest px-4 py-2 text-xs font-semibold text-laz-forest transition-all"
                                            >
                                                {item.cta}
                                            </button>
                                        ) : (
                                            <a
                                                href={item.href}
                                                className="inline-flex min-h-10 sm:min-h-11 items-center justify-center rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest px-4 py-2 text-xs font-semibold text-laz-forest transition-all"
                                            >
                                                {item.cta}
                                            </a>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* FAQ Accordion */}
                        <div className="bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/35 p-6 sm:p-8">
                            <h3 className="text-lg font-bold text-laz-forest">
                                Pertanyaan Umum (FAQ)
                            </h3>
                            <div className="mt-4 divide-y divide-laz-gold/25">
                                {FAQ_ITEMS.map((faq, idx) => {
                                    const isOpen = openFaqIndex === idx;
                                    return (
                                        <div key={faq.q} className="py-3">
                                            <button
                                                type="button"
                                                onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                                                aria-expanded={isOpen}
                                                className="w-full min-h-11 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-laz-forest hover:text-laz-sage transition-colors py-1"
                                            >
                                                <span>{faq.q}</span>
                                                <ChevronDown
                                                    className={`w-4 h-4 shrink-0 text-laz-muted transition-transform duration-200 ${
                                                        isOpen ? 'rotate-180 text-laz-forest' : ''
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            <AnimatePresence initial={false}>
                                                {isOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <p className="pt-2 pb-1 text-sm leading-relaxed text-laz-muted">
                                                            {faq.a}
                                                        </p>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Dasar Hukum Negara & Landasan Syariat Islam */}
                <section id="landasan" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-surface border-b border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Legitimasi &amp; Tata Kelola
                            </p>
                            <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Landasan Syariat Islam &amp; Dasar Hukum Negara
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Pengelolaan zakat, infak, sedekah, dan wakaf di LAZ Amanah Madani berpedoman pada tuntunan Al-Qur&apos;an serta peraturan perundang-undangan Republik Indonesia.
                            </p>
                        </div>

                        <div className="gsap-scroll-item">
                            <Suspense fallback={<SectionFallback minHeight="min-h-[240px]" />}>
                                <LandasanHukumCards />
                            </Suspense>
                        </div>
                    </div>
                </section>

                {/* Transparansi Publik: 8 Asnaf & Tabel Tersamar */}
                <section id="transparansi" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
                        <div className="gsap-scroll-item max-w-2xl">
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Portal Transparansi Penyaluran Publik
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Laporan disajikan langsung dari catatan penyaluran resmi dengan penyamaran identitas penerima demi menjaga akuntabilitas publik dan martabat mustahik.
                            </p>
                        </div>

                        <div className="gsap-scroll-item">
                            <Suspense fallback={<SectionFallback minHeight="min-h-[300px]" />}>
                                <DistribusiAsnafChart porsiAsnaf={porsiAsnaf} />
                            </Suspense>
                        </div>
                        <div className="gsap-scroll-item">
                            <Suspense fallback={<SectionFallback minHeight="min-h-[340px]" />}>
                                <TabelTransparansiPublik laporanPublik={laporanPublik} />
                            </Suspense>
                        </div>
                    </div>
                </section>

                {/* Kontak & Layanan WhatsApp */}
                <section id="kontak" className="gsap-scroll-section scroll-mt-16 sm:scroll-mt-18 py-8 sm:py-12 lg:py-14 bg-laz-surface border-t border-laz-gold/30">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
                        <div className="gsap-scroll-item max-w-2xl">
                            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-laz-sage">
                                Layanan &amp; Konsultasi
                            </p>
                            <h2 className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-laz-forest">
                                Hubungi Kami
                            </h2>
                            <p className="mt-2 text-sm sm:text-base text-laz-muted">
                                Punya pertanyaan seputar perhitungan zakat, konfirmasi transfer, atau pengajuan bantuan mustahik? Tim kami siap membantu langsung via WhatsApp.
                            </p>
                        </div>

                        <div className="gsap-scroll-item grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                            <article className="lg:col-span-6 rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-forest text-laz-cream p-5 sm:p-7 flex flex-col justify-between gap-6">
                                <div className="space-y-3">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-laz-forest-hover border border-laz-gold/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-laz-gold">
                                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                        Konsultasi Langsung
                                    </span>
                                    <h3 className="text-lg sm:text-xl font-bold text-laz-surface">
                                        Layanan WhatsApp Resmi
                                    </h3>
                                    <p className="text-xs sm:text-sm text-laz-cream/85 leading-relaxed">
                                        Hubungi narahubung kami (<span className="font-semibold text-laz-gold">{LAZ_KONTAK.pic}</span>) untuk konfirmasi setoran ZISWAF, permintaan kuitansi resmi, atau konsultasi zakat.
                                    </p>
                                    <div className="pt-1 flex items-center gap-2.5 font-mono text-sm sm:text-base font-bold text-laz-gold">
                                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                                        <span>{LAZ_KONTAK.teleponDisplay}</span>
                                        <span className="text-xs font-sans font-normal text-laz-cream/75">
                                            ({LAZ_KONTAK.pic})
                                        </span>
                                    </div>
                                </div>

                                <a
                                    href={LAZ_KONTAK.whatsappUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
                                >
                                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                                    <span>Chat via WhatsApp Sekarang</span>
                                </a>
                            </article>

                            <article className="lg:col-span-6 rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-cream/55 p-5 sm:p-7 space-y-4">
                                <h3 className="text-base sm:text-lg font-bold text-laz-forest">
                                    Kantor Layanan &amp; Informasi
                                </h3>
                                <ul className="space-y-3 text-xs sm:text-sm">
                                    <li className="flex items-start gap-3 rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <MapPin className="w-4 h-4 text-laz-sage mt-0.5 shrink-0" aria-hidden="true" />
                                        <div>
                                            <p className="font-semibold text-laz-forest">Alamat Kantor</p>
                                            <p className="mt-0.5 text-laz-muted">{LAZ_KONTAK.alamat}</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3 rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <Clock className="w-4 h-4 text-laz-sage mt-0.5 shrink-0" aria-hidden="true" />
                                        <div>
                                            <p className="font-semibold text-laz-forest">Jam Layanan</p>
                                            <p className="mt-0.5 text-laz-muted">{LAZ_KONTAK.jamLayanan}</p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3 rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5">
                                        <Mail className="w-4 h-4 text-laz-sage mt-0.5 shrink-0" aria-hidden="true" />
                                        <div>
                                            <p className="font-semibold text-laz-forest">Email Resmi</p>
                                            <a
                                                href={`mailto:${LAZ_KONTAK.email}`}
                                                className="mt-0.5 inline-block text-laz-forest hover:underline font-medium"
                                            >
                                                {LAZ_KONTAK.email}
                                            </a>
                                        </div>
                                    </li>
                                </ul>
                            </article>
                        </div>
                    </div>
                </section>
            </div>

            {/* Modal Informasi Rekening Resmi */}
            <AnimatePresence>
                {salurkanModalOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-salurkan-title"
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSalurkanModalOpen(false)}
                            className="fixed inset-0 bg-laz-forest/55"
                        />

                        <motion.div
                            data-lenis-prevent
                            initial={{ opacity: 0, scale: 0.97, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 8 }}
                            transition={{ duration: 0.2 }}
                            className="relative z-10 w-full max-w-2xl max-h-[82vh] sm:max-h-[85vh] overflow-y-auto overscroll-contain bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/40 p-4 sm:p-8 shadow-xl space-y-4 sm:space-y-6"
                        >
                            <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-laz-gold/25">
                                <div>
                                    <h3
                                        id="modal-salurkan-title"
                                        className="text-base sm:text-xl font-bold text-laz-forest"
                                    >
                                        Salurkan Zakat, Infak &amp; Wakaf
                                    </h3>
                                    <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-laz-muted">
                                        Pilih rekening resmi sesuai akad agar pencatatan mutasi dana tercatat akurat.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSalurkanModalOpen(false)}
                                    aria-label="Tutup modal rekening"
                                    className="min-h-9 min-w-9 sm:min-h-11 sm:min-w-11 flex items-center justify-center rounded-[var(--radius-button)] text-laz-forest hover:bg-laz-cream shrink-0"
                                >
                                    <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                                </button>
                            </div>

                            <Suspense fallback={<SectionFallback minHeight="min-h-[220px]" />}>
                                <RekeningDirectory rekeningResmi={rekeningResmi} />
                            </Suspense>

                            <p className="text-xs leading-relaxed text-laz-muted border-t border-laz-gold/25 pt-4">
                                Setelah melakukan transfer, silakan konfirmasikan setoran Anda melalui layanan gerai LAZ Amanah Madani Kota Pekanbaru untuk pencatatan transaksi dan penerbitan kuitansi resmi.
                            </p>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Modal Semua Program Aktif */}
            <AnimatePresence>
                {programModalOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-program-title"
                        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setProgramModalOpen(false)}
                            className="fixed inset-0 bg-laz-forest/55"
                        />

                        <motion.div
                            data-lenis-prevent
                            initial={{ opacity: 0, scale: 0.97, y: 8 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 8 }}
                            transition={{ duration: 0.2 }}
                            className="relative z-10 w-full max-w-5xl max-h-[82vh] sm:max-h-[85vh] overflow-y-auto overscroll-contain bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/40 p-4 sm:p-8 shadow-xl space-y-4 sm:space-y-6"
                        >
                            <div className="flex items-start justify-between gap-3 pb-3 sm:pb-4 border-b border-laz-gold/25">
                                <div>
                                    <h3
                                        id="modal-program-title"
                                        className="text-base sm:text-xl font-bold text-laz-forest"
                                    >
                                        Semua Program Penyaluran Aktif ({programAktif.length})
                                    </h3>
                                    <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-laz-muted">
                                        Pilih program yang ingin Anda dukung untuk melihat rekening resmi sesuai akadnya.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setProgramModalOpen(false)}
                                    aria-label="Tutup modal daftar program"
                                    className="min-h-9 min-w-9 sm:min-h-11 sm:min-w-11 flex items-center justify-center rounded-[var(--radius-button)] text-laz-forest hover:bg-laz-cream shrink-0"
                                >
                                    <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {programAktif.map(renderProgramCard)}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}
