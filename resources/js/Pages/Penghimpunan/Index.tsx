import { Link, router, useForm, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Info, Search } from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import CustomSelect from '@/Components/ui/CustomSelect';
import { PrintButton } from '@/Components/ui/PrintReportChrome';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { formatRupiah, formatTanggalId, KATEGORI_INDUK_LABELS } from '@/lib/formatters';
import type {
    JenisDana,
    KategoriInduk,
    MetodeBayar,
    Muzaki,
    Paginator,
    Pengguna,
    Penghimpunan,
    RekeningLembaga,
    SharedPageProps,
} from '@/types/database';

interface PenghimpunanRow extends Penghimpunan {
    muzaki?: Pick<Muzaki, 'id_muzaki' | 'kode_muzaki' | 'nama_muzaki' | 'tipe_muzaki'>;
    jenis_dana?: Pick<JenisDana, 'id_jenis_dana' | 'kode_dana' | 'nama_dana' | 'kategori_induk'>;
    rekening?: Pick<RekeningLembaga, 'id_rekening' | 'nomor_rekening' | 'nama_bank' | 'kategori_induk'>;
    petugas?: Pick<Pengguna, 'id_pengguna' | 'nama_lengkap'>;
}

interface PenghimpunanIndexProps {
    riwayat: Paginator<PenghimpunanRow>;
    muzakiOptions: Pick<Muzaki, 'id_muzaki' | 'kode_muzaki' | 'nama_muzaki' | 'tipe_muzaki' | 'nik_npwp'>[];
    jenisDanaList: Pick<JenisDana, 'id_jenis_dana' | 'kode_dana' | 'nama_dana' | 'kategori_induk' | 'is_terikat'>[];
    rekeningList: Pick<RekeningLembaga, 'id_rekening' | 'nomor_rekening' | 'nama_bank' | 'atas_nama' | 'kategori_induk'>[];
    suggestedReceipt: string;
    filters: {
        search: string;
        metode: string;
        id_jenis_dana: string;
        sort: string;
    };
}

const METODE_OPTIONS: { value: MetodeBayar; label: string }[] = [
    { value: 'TRANSFER_BANK', label: 'Transfer Bank Syariah' },
    { value: 'TUNAI', label: 'Tunai Gerai' },
    { value: 'QRIS', label: 'QRIS Lembaga' },
    { value: 'POTONG_GAJI', label: 'Potong Gaji Mitra' },
];

const METODE_BADGE_STYLES: Record<MetodeBayar, string> = {
    TRANSFER_BANK: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/35',
    TUNAI: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    QRIS: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35',
    POTONG_GAJI: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/35',
};

function getLocalDatetimeDefault(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export default function PenghimpunanIndex({
    riwayat,
    muzakiOptions,
    jenisDanaList,
    rekeningList,
    suggestedReceipt,
    filters,
}: PenghimpunanIndexProps) {
    const { flash, errors: pageErrors } = usePage<SharedPageProps>().props;

    const [filterSearch, setFilterSearch] = useState(filters?.search ?? '');
    const [filterMetode, setFilterMetode] = useState(filters?.metode ?? 'SEMUA');
    const [filterJenisDana, setFilterJenisDana] = useState(filters?.id_jenis_dana ?? '');
    const [filterSort, setFilterSort] = useState(filters?.sort ?? 'terbaru');

    const applyFilters = () => {
        router.get(
            '/penghimpunan',
            {
                search: filterSearch,
                metode: filterMetode,
                id_jenis_dana: filterJenisDana,
                sort: filterSort,
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const { data, setData, post, processing, errors } = useForm({
        nomor_kuitansi: suggestedReceipt,
        id_muzaki: muzakiOptions[0]?.id_muzaki ? String(muzakiOptions[0].id_muzaki) : '',
        id_jenis_dana: '',
        id_rekening: '',
        tgl_setor: getLocalDatetimeDefault(),
        nominal: '',
        metode_bayar: 'TRANSFER_BANK' as MetodeBayar,
    });

    const selectedJenisDana = useMemo(
        () => jenisDanaList.find((j) => String(j.id_jenis_dana) === data.id_jenis_dana) ?? null,
        [jenisDanaList, data.id_jenis_dana],
    );

    const filteredRekening = useMemo(() => {
        if (!selectedJenisDana) {
            return [];
        }
        return rekeningList.filter(
            (rek) => rek.kategori_induk === selectedJenisDana.kategori_induk,
        );
    }, [rekeningList, selectedJenisDana]);

    const pickDefaultRekeningId = (
        matchingRekening: PenghimpunanIndexProps['rekeningList'],
        metodeBayar: MetodeBayar,
    ): string => {
        if (matchingRekening.length === 0) {
            return '';
        }
        if (metodeBayar === 'TUNAI') {
            const kasTunai = matchingRekening.find(
                (r) =>
                    r.nama_bank.toLowerCase().includes('kas') ||
                    r.nomor_rekening.toUpperCase().startsWith('KAS'),
            );
            if (kasTunai) {
                return String(kasTunai.id_rekening);
            }
        }
        return String(matchingRekening[0].id_rekening);
    };

    const handleMetodeBayarChange = (nextMetode: MetodeBayar) => {
        setData((prev) => ({
            ...prev,
            metode_bayar: nextMetode,
            id_rekening:
                nextMetode === 'TUNAI' && selectedJenisDana
                    ? pickDefaultRekeningId(filteredRekening, 'TUNAI')
                    : prev.id_rekening,
        }));
    };

    const handleJenisDanaChange = (nextJenisId: string) => {
        const nextJenis = jenisDanaList.find((j) => String(j.id_jenis_dana) === nextJenisId);
        const matchingRekening = nextJenis
            ? rekeningList.filter((r) => r.kategori_induk === nextJenis.kategori_induk)
            : [];

        setData((prev) => ({
            ...prev,
            id_jenis_dana: nextJenisId,
            id_rekening: pickDefaultRekeningId(matchingRekening, prev.metode_bayar),
        }));
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/penghimpunan', {
            preserveScroll: true,
            onSuccess: (page) => {
                const nextReceipt =
                    (page.props as Partial<PenghimpunanIndexProps>).suggestedReceipt ?? suggestedReceipt;
                setData({
                    nomor_kuitansi: nextReceipt,
                    id_muzaki: muzakiOptions[0]?.id_muzaki ? String(muzakiOptions[0].id_muzaki) : '',
                    id_jenis_dana: '',
                    id_rekening: '',
                    tgl_setor: getLocalDatetimeDefault(),
                    nominal: '',
                    metode_bayar: 'TRANSFER_BANK',
                });
            },
        });
    };

    const dbError = pageErrors.db_error;

    return (
        <DashboardLayout
            title="Penghimpunan"
            printMeta={{
                title: 'Laporan Riwayat Transaksi Penghimpunan ZISWAF',
                subtitle: 'Daftar setoran masuk muzaki beserta nomor kuitansi dan rekening tujuan',
            }}
        >
            <div className="space-y-8">
                {flash.success && (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 p-4 rounded-[var(--radius-button)] bg-laz-sage/15 border border-laz-sage/40 text-laz-forest text-sm"
                    >
                        <CheckCircle2 className="w-4 h-4 mt-0.5 text-laz-sage shrink-0" aria-hidden="true" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {dbError && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 p-4 rounded-[var(--radius-button)] bg-laz-danger/10 border border-laz-danger/35 text-laz-danger text-sm"
                    >
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                        <div>
                            <p className="font-semibold">Penolakan Validasi Basis Data (SQLSTATE)</p>
                            <p className="mt-0.5">{dbError}</p>
                        </div>
                    </div>
                )}

                {/* Form Pencatatan via sp_catat_penghimpunan */}
                <section
                    aria-labelledby="form-penghimpunan-heading"
                    className="print:hidden bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/35 p-6 sm:p-8"
                >
                    <div className="pb-5 border-b border-laz-gold/25 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h3 id="form-penghimpunan-heading" className="text-lg font-bold text-laz-forest">
                                Formulir Setoran Masuk
                            </h3>
                            <p className="mt-1 text-sm text-laz-muted">
                                Mencatat transaksi masuk, memperbarui saldo kantong dana, dan membuat jurnal mutasi kas secara otomatis.
                            </p>
                        </div>
                        <Link
                            href="/muzaki"
                            className="min-h-10 sm:min-h-11 px-4 py-2 rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 text-laz-forest hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest active:scale-[0.98] text-xs sm:text-sm font-semibold inline-flex items-center transition-all"
                        >
                            Kelola Data Muzaki
                        </Link>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label htmlFor="nomor_kuitansi" className="block text-sm font-medium text-laz-forest mb-1.5">
                                Nomor Kuitansi
                            </label>
                            <input
                                id="nomor_kuitansi"
                                type="text"
                                required
                                value={data.nomor_kuitansi}
                                onChange={(e) => setData('nomor_kuitansi', e.target.value)}
                                className="w-full min-h-11 px-3.5 py-2 rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface font-mono text-sm text-laz-forest focus:border-laz-forest focus:outline-none"
                            />
                            {errors.nomor_kuitansi && (
                                <p className="mt-1 text-xs text-laz-danger">{errors.nomor_kuitansi}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="tgl_setor" className="block text-sm font-medium text-laz-forest mb-1.5">
                                Waktu Setoran
                            </label>
                            <input
                                id="tgl_setor"
                                type="datetime-local"
                                required
                                value={data.tgl_setor}
                                onChange={(e) => setData('tgl_setor', e.target.value)}
                                className="w-full min-h-11 px-3.5 py-2 rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface font-mono text-sm text-laz-forest focus:border-laz-forest focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-laz-forest mb-1.5">
                                Muzaki (Donatur)
                            </label>
                            <CustomSelect
                                ariaLabel="Muzaki (Donatur)"
                                searchable
                                searchPlaceholder="Cari nama atau kode muzaki…"
                                value={data.id_muzaki}
                                onChange={(val) => setData('id_muzaki', val)}
                                placeholder="Pilih muzaki..."
                                options={[
                                    { value: '', label: 'Pilih muzaki...' },
                                    ...muzakiOptions.map((m) => ({
                                        value: String(m.id_muzaki),
                                        label: `${m.kode_muzaki} - ${m.nama_muzaki} (${m.tipe_muzaki})`,
                                    })),
                                ]}
                            />
                            {errors.id_muzaki && (
                                <p className="mt-1 text-xs text-laz-danger">{errors.id_muzaki}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-laz-forest mb-1.5">
                                Metode Pembayaran
                            </label>
                            <CustomSelect
                                ariaLabel="Metode Pembayaran"
                                value={data.metode_bayar}
                                onChange={(val) => handleMetodeBayarChange(val as MetodeBayar)}
                                options={METODE_OPTIONS.map((opt) => ({
                                    value: opt.value,
                                    label: opt.label,
                                }))}
                            />
                        </div>

                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-laz-forest mb-1.5">
                                Jenis Dana &amp; Akad Syariah
                            </label>
                            <CustomSelect
                                ariaLabel="Jenis Dana dan Akad Syariah"
                                value={data.id_jenis_dana}
                                onChange={(val) => handleJenisDanaChange(val)}
                                placeholder="Pilih jenis dana ZIS..."
                                options={[
                                    { value: '', label: 'Pilih jenis dana ZIS...' },
                                    ...jenisDanaList.map((j) => ({
                                        value: String(j.id_jenis_dana),
                                        label: `[${KATEGORI_INDUK_LABELS[j.kategori_induk as KategoriInduk]}] ${j.nama_dana}`,
                                    })),
                                ]}
                            />
                            {errors.id_jenis_dana && (
                                <p className="mt-1 text-xs text-laz-danger">{errors.id_jenis_dana}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-laz-forest mb-1.5">
                                Rekening Tujuan (Otomatis Sesuai Akad)
                            </label>
                            <CustomSelect
                                ariaLabel="Rekening Tujuan"
                                disabled={!selectedJenisDana || data.metode_bayar === 'TUNAI'}
                                value={data.id_rekening}
                                onChange={(val) => setData('id_rekening', val)}
                                placeholder={
                                    selectedJenisDana
                                        ? 'Pilih rekening sesuai akad...'
                                        : 'Pilih jenis dana terlebih dahulu'
                                }
                                options={[
                                    {
                                        value: '',
                                        label: selectedJenisDana
                                            ? 'Pilih rekening sesuai akad...'
                                            : 'Pilih jenis dana terlebih dahulu',
                                    },
                                    ...filteredRekening.map((r) => ({
                                        value: String(r.id_rekening),
                                        label: `${r.nama_bank} - ${r.nomor_rekening}`,
                                    })),
                                ]}
                            />
                            {data.metode_bayar === 'TUNAI' ? (
                                <p className="mt-1.5 text-xs text-laz-muted flex items-center gap-1.5">
                                    <Info className="w-3.5 h-3.5 text-laz-sage shrink-0" aria-hidden="true" />
                                    <span>
                                        {selectedJenisDana
                                            ? 'Pembayaran Tunai Gerai: akun kas/penampungan akad dipilih otomatis dan dikunci.'
                                            : 'Pembayaran Tunai Gerai: pilih jenis dana terlebih dahulu (rekening dikunci otomatis).'}
                                    </span>
                                </p>
                            ) : (
                                selectedJenisDana && (
                                    <p className="mt-1.5 text-xs text-laz-muted flex items-center gap-1.5">
                                        <Info className="w-3.5 h-3.5 text-laz-sage shrink-0" aria-hidden="true" />
                                        <span>
                                            Menampilkan rekening khusus akad {KATEGORI_INDUK_LABELS[selectedJenisDana.kategori_induk]}.
                                        </span>
                                    </p>
                                )
                            )}
                            {errors.id_rekening && (
                                <p className="mt-1 text-xs text-laz-danger">{errors.id_rekening}</p>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <label htmlFor="nominal" className="block text-sm font-medium text-laz-forest mb-1.5">
                                Nominal Setoran (Rp)
                            </label>
                            <input
                                id="nominal"
                                type="number"
                                min="1000"
                                step="100"
                                required
                                value={data.nominal}
                                onChange={(e) => setData('nominal', e.target.value)}
                                placeholder="Contoh: 2500000"
                                className="w-full min-h-11 px-3.5 py-2 rounded-[var(--radius-button)] border border-laz-gold/50 bg-laz-surface font-mono tabular-nums text-base font-semibold text-laz-forest focus:border-laz-forest focus:outline-none"
                            />
                            {errors.nominal && (
                                <p className="mt-1 text-xs text-laz-danger">{errors.nominal}</p>
                            )}
                        </div>

                        <div className="md:col-span-2 pt-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-11 px-6 py-2.5 rounded-[var(--radius-button)] bg-laz-forest hover:bg-laz-forest-hover disabled:opacity-60 text-laz-surface text-sm font-semibold transition-colors"
                            >
                                {processing ? 'Menjalankan Stored Procedure...' : 'Catat Setoran Penghimpunan'}
                            </button>
                        </div>
                    </form>
                </section>

                {/* Riwayat Penghimpunan */}
                <section
                    aria-labelledby="riwayat-penghimpunan-heading"
                    className="bg-laz-surface rounded-[var(--radius-card)] border border-laz-gold/35 overflow-hidden"
                >
                    <div className="p-4 sm:p-6 border-b border-laz-gold/25 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 id="riwayat-penghimpunan-heading" className="text-base font-bold text-laz-forest">
                                Riwayat Transaksi Penghimpunan Terbaru
                            </h3>
                            <p className="mt-1 text-xs sm:text-sm text-laz-muted">
                                Diurutkan dari kuitansi terbaru (paginasi 15 baris per halaman).
                            </p>
                        </div>
                        <PrintButton label="Cetak Riwayat" />
                    </div>

                    {/* Filter & Sort Bar */}
                    <div className="print:hidden px-4 sm:px-6 py-3.5 bg-laz-cream/40 border-b border-laz-gold/25 flex flex-col lg:flex-row lg:items-center gap-2.5">
                        <div className="relative flex-1 min-w-0">
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-laz-muted"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={filterSearch}
                                onChange={(e) => setFilterSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                placeholder="Cari nomor kuitansi atau nama muzaki…"
                                aria-label="Cari nomor kuitansi atau nama muzaki"
                                className="min-h-10 w-full rounded-[var(--radius-button)] border border-laz-gold/45 bg-laz-surface py-2 pl-9 pr-3 text-xs text-laz-forest placeholder:text-laz-muted/70 focus:border-laz-forest focus:outline-none focus:ring-2 focus:ring-laz-forest/15 sm:text-sm"
                            />
                        </div>

                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2.5">
                            <CustomSelect
                                ariaLabel="Filter metode bayar"
                                value={filterMetode}
                                onChange={setFilterMetode}
                                className="w-full sm:w-44"
                                options={[
                                    { value: 'SEMUA', label: 'Semua Metode' },
                                    ...METODE_OPTIONS.map((m) => ({ value: m.value, label: m.label })),
                                ]}
                            />

                            <CustomSelect
                                ariaLabel="Filter jenis dana"
                                value={filterJenisDana}
                                onChange={setFilterJenisDana}
                                className="w-full sm:w-52"
                                options={[
                                    { value: '', label: 'Semua Kantong Dana' },
                                    ...jenisDanaList.map((jd) => ({
                                        value: String(jd.id_jenis_dana),
                                        label: `${jd.kode_dana} — ${jd.nama_dana}`,
                                    })),
                                ]}
                            />

                            <CustomSelect
                                ariaLabel="Urutkan riwayat penghimpunan"
                                value={filterSort}
                                onChange={setFilterSort}
                                className="w-full sm:w-44"
                                options={[
                                    { value: 'terbaru', label: 'Terbaru' },
                                    { value: 'terlama', label: 'Terlama' },
                                    { value: 'nominal_tertinggi', label: 'Nominal Tertinggi' },
                                    { value: 'nominal_terendah', label: 'Nominal Terendah' },
                                ]}
                            />

                            <button
                                type="button"
                                onClick={applyFilters}
                                className="min-h-10 w-full sm:w-auto px-4 py-2 rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 text-laz-forest hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest active:scale-[0.98] text-xs sm:text-sm font-semibold transition-all"
                            >
                                Terapkan
                            </button>
                        </div>
                    </div>

                    {riwayat.data.length === 0 ? (
                        <div className="p-8 text-center text-sm text-laz-muted">
                            Belum ada transaksi penghimpunan tercatat.
                        </div>
                    ) : (
                        <>
                            {/* Mobile Card View */}
                            <div className="md:hidden print:hidden divide-y divide-laz-gold/20">
                                {riwayat.data.map((row) => (
                                    <article key={`mob-${row.id_penghimpunan}`} className="p-4 space-y-2.5">
                                        <div className="flex items-start justify-between gap-2.5">
                                            <div className="min-w-0">
                                                <p className="font-mono text-xs font-bold text-laz-forest">
                                                    {row.nomor_kuitansi}
                                                </p>
                                                <p className="text-sm font-semibold text-laz-forest mt-0.5 leading-snug">
                                                    {row.muzaki?.nama_muzaki ?? '-'}
                                                </p>
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 rounded-[var(--radius-badge)] border text-[10px] font-semibold shrink-0 ${METODE_BADGE_STYLES[row.metode_bayar]}`}
                                            >
                                                {row.metode_bayar}
                                            </span>
                                        </div>

                                        <div className="text-xs text-laz-muted">
                                            <p className="font-medium text-laz-forest">
                                                {row.jenis_dana?.nama_dana ?? '-'}
                                            </p>
                                            <p className="mt-0.5">
                                                {row.rekening?.nama_bank ?? '-'} ({row.rekening?.nomor_rekening ?? '-'})
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-laz-gold/15">
                                            <span className="text-[11px] text-laz-muted">
                                                {formatTanggalId(row.tgl_setor)}
                                            </span>
                                            <span className="font-mono tabular-nums text-sm font-bold text-laz-sage">
                                                {formatRupiah(row.nominal)}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>

                            {/* Desktop Table View */}
                            <div className="hidden md:block print:block print:overflow-visible overflow-x-auto">
                                <table className="w-full text-left border-collapse text-sm">
                                    <thead>
                                        <tr className="bg-laz-cream/70 border-b border-laz-gold/30 text-xs font-semibold uppercase tracking-wider text-laz-muted">
                                            <th className="py-3.5 px-5">Kuitansi &amp; Tanggal</th>
                                            <th className="py-3.5 px-5">Muzaki</th>
                                            <th className="py-3.5 px-5">Jenis Dana &amp; Rekening</th>
                                            <th className="py-3.5 px-5">Metode</th>
                                            <th className="py-3.5 px-5 text-right">Nominal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-laz-gold/20">
                                        {riwayat.data.map((row) => (
                                            <tr
                                                key={row.id_penghimpunan}
                                                className="hover:bg-laz-cream/50 transition-colors"
                                            >
                                                <td className="py-4 px-5 whitespace-nowrap">
                                                    <p className="font-mono font-semibold text-laz-forest">
                                                        {row.nomor_kuitansi}
                                                    </p>
                                                    <p className="text-xs text-laz-muted mt-0.5">
                                                        {formatTanggalId(row.tgl_setor)}
                                                    </p>
                                                </td>
                                                <td className="py-4 px-5">
                                                    <p className="font-semibold text-laz-forest">
                                                        {row.muzaki?.nama_muzaki ?? '-'}
                                                    </p>
                                                    <p className="text-xs font-mono text-laz-muted mt-0.5">
                                                        {row.muzaki?.kode_muzaki ?? ''}
                                                    </p>
                                                </td>
                                                <td className="py-4 px-5">
                                                    <p className="font-medium text-laz-forest">
                                                        {row.jenis_dana?.nama_dana ?? '-'}
                                                    </p>
                                                    <p className="text-xs text-laz-muted mt-0.5">
                                                        {row.rekening?.nama_bank ?? '-'} ({row.rekening?.nomor_rekening ?? '-'})
                                                    </p>
                                                </td>
                                                <td className="py-4 px-5 whitespace-nowrap">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-[var(--radius-badge)] border text-xs font-semibold ${METODE_BADGE_STYLES[row.metode_bayar]}`}
                                                    >
                                                        {row.metode_bayar}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-5 whitespace-nowrap text-right font-mono tabular-nums font-bold text-laz-sage">
                                                    {formatRupiah(row.nominal)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {riwayat.last_page > 1 && (
                        <div className="print:hidden px-5 py-4 border-t border-laz-gold/25 flex items-center justify-between text-xs text-laz-muted">
                            <span>
                                Halaman {riwayat.current_page} dari {riwayat.last_page} (total {riwayat.total} transaksi)
                            </span>
                            <div className="flex items-center gap-2">
                                {riwayat.prev_page_url && (
                                    <Link
                                        href={riwayat.prev_page_url}
                                        className="min-h-11 px-4 inline-flex items-center rounded-[var(--radius-button)] border border-laz-gold/40 bg-laz-cream text-laz-forest font-semibold"
                                    >
                                        Sebelumnya
                                    </Link>
                                )}
                                {riwayat.next_page_url && (
                                    <Link
                                        href={riwayat.next_page_url}
                                        className="min-h-11 px-4 inline-flex items-center rounded-[var(--radius-button)] border border-laz-gold/40 bg-laz-cream text-laz-forest font-semibold"
                                    >
                                        Berikutnya
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}
