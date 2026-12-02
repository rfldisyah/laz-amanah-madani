import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, Layers, Search } from 'lucide-react';

import CustomSelect from '@/Components/ui/CustomSelect';
import { PrintButton } from '@/Components/ui/PrintReportChrome';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { formatRupiah, formatTanggalId } from '@/lib/formatters';
import type {
    JenisDana,
    MutasiDana,
    Paginator,
    RekeningLembaga,
} from '@/types/database';

type MutasiRow = MutasiDana & {
    jenis_dana?: Pick<
        JenisDana,
        'id_jenis_dana' | 'kode_dana' | 'nama_dana' | 'kategori_induk'
    >;
    rekening?: Pick<
        RekeningLembaga,
        'id_rekening' | 'nama_bank' | 'nomor_rekening'
    >;
};

interface PartitionMeta {
    name: string;
    description: string;
    rows: number;
}

interface BukuBesarProps {
    mutasi: Paginator<MutasiRow>;
    partitions: PartitionMeta[];
    jenisDanaList: Pick<JenisDana, 'id_jenis_dana' | 'kode_dana' | 'nama_dana'>[];
    filters: {
        tahun: string;
        jenis_mutasi: string;
        id_jenis_dana: string;
        search: string;
    };
}

export default function BukuBesar({
    mutasi,
    partitions,
    jenisDanaList,
    filters,
}: BukuBesarProps) {
    const [tahun, setTahun] = useState(filters.tahun);
    const [jenisMutasi, setJenisMutasi] = useState(filters.jenis_mutasi);
    const [idJenisDana, setIdJenisDana] = useState(filters.id_jenis_dana);
    const [search, setSearch] = useState(filters.search);
    const [sortBy, setSortBy] = useState((filters as { sort?: string }).sort ?? 'terbaru');

    const applyFilters = (overrideTahun?: string) => {
        const nextTahun = overrideTahun ?? tahun;
        if (overrideTahun) setTahun(overrideTahun);

        router.get(
            '/admin/mutasi',
            {
                tahun: nextTahun,
                jenis_mutasi: jenisMutasi,
                id_jenis_dana: idJenisDana,
                search,
                sort: sortBy,
            },
            { preserveState: true, replace: true },
        );
    };

    return (
        <DashboardLayout
            title="Buku Besar"
            printMeta={{
                title: 'Laporan Buku Besar Mutasi Dana (Terpartisi)',
                subtitle: 'Riwayat mutasi kas masuk dan keluar berdasarkan partisi tahun transaksi',
                filterSummary: `Partisi: ${tahun} • Jenis: ${jenisMutasi}`,
            }}
        >
            <Head title="Buku Besar" />

            <div className="space-y-4 sm:space-y-6">
                <div className="print:hidden">
                    <h1 className="text-xl font-bold text-laz-forest sm:text-2xl">
                        Buku Besar Mutasi Dana (Partitioned)
                    </h1>
                    <p className="mt-1 text-xs text-laz-muted sm:text-sm">
                        Penjelajah riwayat mutasi kas yang dikelompokkan
                        berdasarkan tahun transaksi (2024, 2025, 2026+).
                    </p>
                </div>

                {/* Partition Overview Cards */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                    {partitions.map((p) => {
                        const targetYear =
                            p.name === 'p2024'
                                ? '2024'
                                : p.name === 'p2025'
                                  ? '2025'
                                  : p.name === 'p2026'
                                    ? '2026'
                                    : '2027+';
                        const isSelected = tahun === targetYear;

                        return (
                            <button
                                key={p.name}
                                type="button"
                                onClick={() => applyFilters(targetYear)}
                                className={`flex flex-col gap-1.5 rounded-[var(--radius-card)] border p-3 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:p-4 ${
                                    isSelected
                                        ? 'border-laz-forest bg-laz-forest text-laz-surface'
                                        : 'border-laz-gold/35 bg-laz-surface text-laz-forest hover:bg-laz-cream'
                                }`}
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1 text-[11px] font-mono opacity-80 sm:gap-1.5 sm:text-xs">
                                        <Layers
                                            className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">{p.name}</span>
                                    </div>
                                    <p className="mt-0.5 whitespace-nowrap text-sm font-bold sm:mt-1 sm:text-base">
                                        Partisi {targetYear}
                                    </p>
                                </div>
                                <div className="whitespace-nowrap font-mono text-xs font-semibold opacity-90 sm:text-right sm:text-sm">
                                    {p.rows.toLocaleString('id-ID')} baris
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Filter Bar */}
                <div className="print:hidden flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-laz-gold/35 bg-laz-surface p-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-3 sm:p-4">
                    <div className="relative min-w-0 flex-1 sm:min-w-52">
                        <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-laz-muted"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' && applyFilters()
                            }
                            placeholder="Cari nomor referensi atau keterangan…"
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-laz-gold/45 bg-laz-cream/50 py-2 pl-9 pr-3 text-xs text-laz-forest placeholder:text-laz-muted/70 focus:border-laz-forest focus:outline-none focus:ring-2 focus:ring-laz-forest/15 sm:min-h-11 sm:py-2.5 sm:pr-4 sm:text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
                        <CustomSelect
                            ariaLabel="Filter tahun partisi"
                            value={tahun}
                            onChange={setTahun}
                            className="w-full sm:w-40"
                            options={[
                                { value: '2026', label: 'Partisi 2026' },
                                { value: '2025', label: 'Partisi 2025' },
                                { value: '2024', label: 'Partisi 2024' },
                                { value: '2027+', label: 'Partisi 2027+' },
                                { value: 'SEMUA', label: 'Semua Tahun' },
                            ]}
                        />

                        <CustomSelect
                            ariaLabel="Filter jenis mutasi"
                            value={jenisMutasi}
                            onChange={setJenisMutasi}
                            className="w-full sm:w-40"
                            options={[
                                { value: 'SEMUA', label: 'Semua Mutasi' },
                                { value: 'MASUK', label: 'Mutasi Masuk' },
                                { value: 'KELUAR', label: 'Mutasi Keluar' },
                            ]}
                        />

                        <CustomSelect
                            ariaLabel="Filter jenis dana"
                            value={idJenisDana}
                            onChange={setIdJenisDana}
                            className="col-span-2 w-full sm:w-64"
                            options={[
                                { value: '', label: 'Semua Kantong Dana' },
                                ...jenisDanaList.map((jd) => ({
                                    value: String(jd.id_jenis_dana),
                                    label: `${jd.kode_dana} — ${jd.nama_dana}`,
                                })),
                            ]}
                        />

                        <CustomSelect
                            ariaLabel="Urutkan mutasi dana"
                            value={sortBy}
                            onChange={setSortBy}
                            className="col-span-2 w-full sm:w-44"
                            options={[
                                { value: 'terbaru', label: 'Terbaru' },
                                { value: 'terlama', label: 'Terlama' },
                                { value: 'nominal_tertinggi', label: 'Nominal Tertinggi' },
                                { value: 'nominal_terendah', label: 'Nominal Terendah' },
                            ]}
                        />

                        <button
                            type="button"
                            onClick={() => applyFilters()}
                            className="col-span-2 min-h-10 w-full rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 px-4 py-2 text-xs font-semibold text-laz-forest transition-all hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest active:scale-[0.98] sm:min-h-11 sm:w-auto sm:py-2.5 sm:text-sm"
                        >
                            Terapkan
                        </button>

                        <PrintButton label="Cetak Mutasi" className="col-span-2" />
                    </div>
                </div>

                {/* Ledger Table */}
                <div className="overflow-hidden rounded-[var(--radius-card)] border border-laz-gold/35 bg-laz-surface">
                    {/* Mobile Card View */}
                    <div className="divide-y divide-laz-gold/20 md:hidden print:hidden">
                        {mutasi.data.length === 0 ? (
                            <p className="px-4 py-10 text-center text-sm text-laz-muted">
                                Tidak ada catatan mutasi pada partisi/filter ini.
                            </p>
                        ) : (
                            mutasi.data.map((m) => (
                                <div
                                    key={`${m.id_mutasi}-${m.waktu_mutasi}`}
                                    className="space-y-2 p-3.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate font-mono text-xs font-semibold text-laz-forest">
                                                {m.nomor_referensi}
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-laz-muted">
                                                {formatTanggalId(m.waktu_mutasi)}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                                m.jenis_mutasi === 'MASUK'
                                                    ? 'border border-laz-sage/40 bg-laz-sage/20 text-laz-forest'
                                                    : 'border border-laz-warning/35 bg-laz-warning/15 text-laz-warning'
                                            }`}
                                        >
                                            {m.jenis_mutasi === 'MASUK' ? (
                                                <ArrowDownLeft
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <ArrowUpRight
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                            )}
                                            {m.jenis_mutasi}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-laz-forest">
                                            {m.jenis_dana?.nama_dana ?? '—'}
                                        </p>
                                        <p className="mt-0.5 text-xs text-laz-muted">
                                            {m.rekening
                                                ? `${m.rekening.nama_bank} (${m.rekening.nomor_rekening})`
                                                : '—'}
                                        </p>
                                    </div>

                                    <div className="flex items-baseline justify-between border-t border-laz-gold/15 pt-2">
                                        <div>
                                            <p className="text-[11px] text-laz-muted">
                                                Nominal
                                            </p>
                                            <p className="font-mono text-sm font-semibold text-laz-forest">
                                                {formatRupiah(m.nominal_mutasi)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[11px] text-laz-muted">
                                                Saldo Sesudah
                                            </p>
                                            <p className="font-mono text-xs font-medium text-laz-muted">
                                                {formatRupiah(m.saldo_sesudah)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden overflow-x-auto md:block print:block print:overflow-visible">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-laz-gold/25 bg-laz-cream/60">
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Waktu & Referensi
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Kantong Dana / Bank
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Arus
                                    </th>
                                    <th className="px-4 py-3 text-right font-semibold text-laz-forest">
                                        Nominal
                                    </th>
                                    <th className="px-4 py-3 text-right font-semibold text-laz-forest">
                                        Saldo Sesudah
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-laz-gold/20">
                                {mutasi.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-laz-muted"
                                        >
                                            Tidak ada catatan mutasi pada
                                            partisi/filter ini.
                                        </td>
                                    </tr>
                                ) : (
                                    mutasi.data.map((m) => (
                                        <tr
                                            key={`${m.id_mutasi}-${m.waktu_mutasi}`}
                                            className="hover:bg-laz-cream/40"
                                        >
                                            <td className="px-4 py-3">
                                                <p className="font-mono font-semibold text-laz-forest">
                                                    {m.nomor_referensi}
                                                </p>
                                                <p className="mt-0.5 text-xs text-laz-muted">
                                                    {formatTanggalId(
                                                        m.waktu_mutasi,
                                                    )}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-laz-forest">
                                                    {m.jenis_dana?.nama_dana ??
                                                        '—'}
                                                </p>
                                                <p className="mt-0.5 text-xs text-laz-muted">
                                                    {m.rekening
                                                        ? `${m.rekening.nama_bank} (${m.rekening.nomor_rekening})`
                                                        : '—'}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                        m.jenis_mutasi ===
                                                        'MASUK'
                                                            ? 'border border-laz-sage/40 bg-laz-sage/20 text-laz-forest'
                                                            : 'border border-laz-warning/35 bg-laz-warning/15 text-laz-warning'
                                                    }`}
                                                >
                                                    {m.jenis_mutasi ===
                                                    'MASUK' ? (
                                                        <ArrowDownLeft
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <ArrowUpRight
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    {m.jenis_mutasi}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono font-semibold text-laz-forest">
                                                {formatRupiah(m.nominal_mutasi)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono text-laz-muted">
                                                {formatRupiah(m.saldo_sesudah)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {mutasi.last_page > 1 && (
                        <div className="print:hidden flex flex-col gap-2 border-t border-laz-gold/25 px-4 py-3 text-xs text-laz-muted sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                            <span>
                                Halaman {mutasi.current_page} dari{' '}
                                {mutasi.last_page} (total{' '}
                                {mutasi.total.toLocaleString('id-ID')} mutasi)
                            </span>
                            <div className="flex items-center gap-2">
                                {mutasi.prev_page_url && (
                                    <Link
                                        href={mutasi.prev_page_url}
                                        className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-laz-gold/40 bg-laz-cream px-4 font-semibold text-laz-forest"
                                    >
                                        Sebelumnya
                                    </Link>
                                )}
                                {mutasi.next_page_url && (
                                    <Link
                                        href={mutasi.next_page_url}
                                        className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-laz-gold/40 bg-laz-cream px-4 font-semibold text-laz-forest"
                                    >
                                        Berikutnya
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}
