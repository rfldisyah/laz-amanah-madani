import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Lock, Search } from 'lucide-react';

import CustomSelect from '@/Components/ui/CustomSelect';
import { PrintButton } from '@/Components/ui/PrintReportChrome';
import DashboardLayout from '@/Layouts/DashboardLayout';
import { formatTanggalId } from '@/lib/formatters';
import type { AksiAudit, LogAudit, Paginator } from '@/types/database';

interface AuditTrailProps {
    logs: Paginator<LogAudit>;
    filters: { search: string; aksi: string };
}

const AKSI_STYLES: Record<AksiAudit, string> = {
    INSERT: 'border border-laz-sage/40 bg-laz-sage/20 text-laz-forest',
    UPDATE: 'border border-laz-warning/35 bg-laz-warning/15 text-laz-warning',
    DELETE: 'border border-laz-danger/35 bg-laz-danger/10 text-laz-danger',
};

export default function AuditTrail({ logs, filters }: AuditTrailProps) {
    const [search, setSearch] = useState(filters.search);
    const [aksi, setAksi] = useState(filters.aksi);
    const [sortBy, setSortBy] = useState((filters as { sort?: string }).sort ?? 'terbaru');

    const applyFilters = () => {
        router.get(
            '/admin/audit',
            { search, aksi, sort: sortBy },
            { preserveState: true, replace: true },
        );
    };

    return (
        <DashboardLayout
            title="Audit Trail"
            printMeta={{
                title: 'Laporan Audit Trail Sistem (Read-Only)',
                subtitle: 'Rekam jejak perubahan data penting yang tercatat otomatis oleh sistem',
                filterSummary: `Aksi: ${aksi}`,
            }}
        >
            <Head title="Audit Trail" />

            <div className="space-y-4 sm:space-y-6">
                <div className="print:hidden flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-laz-forest sm:text-2xl">
                            Audit Trail Sistem (Read-Only)
                        </h1>
                        <p className="mt-1 text-xs text-laz-muted sm:text-sm">
                            Rekam jejak perubahan data penting yang tercatat
                            otomatis oleh sistem.
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-laz-gold/45 bg-laz-cream px-3 py-1.5 text-[11px] font-semibold text-laz-forest sm:px-4 sm:py-2 sm:text-xs">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Mode Auditor (Tidak Dapat Diubah/Hapus)
                    </div>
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
                            placeholder="Cari nama tabel, kolom, aktor, atau ID record…"
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-laz-gold/45 bg-laz-cream/50 py-2 pl-9 pr-3 text-xs text-laz-forest placeholder:text-laz-muted/70 focus:border-laz-forest focus:outline-none focus:ring-2 focus:ring-laz-forest/15 sm:min-h-11 sm:py-2.5 sm:pr-4 sm:text-sm"
                        />
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
                        <CustomSelect
                            ariaLabel="Filter aksi audit"
                            value={aksi}
                            onChange={setAksi}
                            className="w-full sm:w-44"
                            options={[
                                { value: 'SEMUA', label: 'Semua Aksi' },
                                { value: 'INSERT', label: 'INSERT' },
                                { value: 'UPDATE', label: 'UPDATE' },
                                { value: 'DELETE', label: 'DELETE' },
                            ]}
                        />

                        <CustomSelect
                            ariaLabel="Urutkan log audit"
                            value={sortBy}
                            onChange={setSortBy}
                            className="w-full sm:w-36"
                            options={[
                                { value: 'terbaru', label: 'Terbaru' },
                                { value: 'terlama', label: 'Terlama' },
                            ]}
                        />

                        <button
                            type="button"
                            onClick={applyFilters}
                            className="min-h-10 w-full rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 px-4 py-2 text-xs font-semibold text-laz-forest transition-all hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest active:scale-[0.98] sm:min-h-11 sm:w-auto sm:py-2.5 sm:text-sm"
                        >
                            Terapkan
                        </button>

                        <PrintButton label="Cetak Audit" />
                    </div>
                </div>

                {/* Read-only Audit Table */}
                <div className="overflow-hidden rounded-[var(--radius-card)] border border-laz-gold/35 bg-laz-surface">
                    {/* Mobile Card View */}
                    <div className="divide-y divide-laz-gold/20 md:hidden print:hidden">
                        {logs.data.length === 0 ? (
                            <p className="px-4 py-10 text-center text-sm text-laz-muted">
                                Tidak ada log audit sesuai filter.
                            </p>
                        ) : (
                            logs.data.map((log) => (
                                <div
                                    key={log.id_audit}
                                    className="space-y-2 p-3.5"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="truncate font-mono text-xs font-semibold text-laz-forest">
                                                {log.nama_tabel}{' '}
                                                <span className="font-normal text-laz-muted">
                                                    #{log.id_record}
                                                </span>
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-laz-muted">
                                                {formatTanggalId(
                                                    log.waktu_kejadian,
                                                )}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${AKSI_STYLES[log.aksi]}`}
                                        >
                                            {log.aksi}
                                        </span>
                                    </div>

                                    <div className="rounded-[var(--radius-button)] bg-laz-cream/50 p-2 font-mono text-xs">
                                        <p className="font-semibold text-laz-forest">
                                            {log.kolom_berubah}
                                        </p>
                                        <p className="mt-0.5 break-all text-[11px] text-laz-muted">
                                            {log.nilai_lama ?? 'NULL'} →{' '}
                                            {log.nilai_baru ?? 'NULL'}
                                        </p>
                                    </div>

                                    <p className="font-mono text-[11px] text-laz-muted">
                                        Oleh: {log.dilakukan_oleh}
                                    </p>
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
                                        Waktu Kejadian
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Tabel / Record
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Aksi
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Kolom & Perubahan
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-laz-forest">
                                        Eksekutor DB
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-laz-gold/20">
                                {logs.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-laz-muted"
                                        >
                                            Tidak ada log audit sesuai filter.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.data.map((log) => (
                                        <tr
                                            key={log.id_audit}
                                            className="hover:bg-laz-cream/40"
                                        >
                                            <td className="px-4 py-3 text-xs text-laz-muted">
                                                {formatTanggalId(
                                                    log.waktu_kejadian,
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-mono font-semibold text-laz-forest">
                                                    {log.nama_tabel}
                                                </p>
                                                <p className="font-mono text-xs text-laz-muted">
                                                    ID: {log.id_record}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${AKSI_STYLES[log.aksi]}`}
                                                >
                                                    {log.aksi}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-mono text-xs font-semibold text-laz-forest">
                                                    {log.kolom_berubah}
                                                </p>
                                                <p className="mt-0.5 font-mono text-xs text-laz-muted">
                                                    {log.nilai_lama ?? 'NULL'} →{' '}
                                                    {log.nilai_baru ?? 'NULL'}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-xs text-laz-muted">
                                                {log.dilakukan_oleh}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {logs.last_page > 1 && (
                        <div className="print:hidden flex flex-col gap-2 border-t border-laz-gold/25 px-4 py-3 text-xs text-laz-muted sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                            <span>
                                Halaman {logs.current_page} dari{' '}
                                {logs.last_page} (total {logs.total} entri)
                            </span>
                            <div className="flex items-center gap-2">
                                {logs.prev_page_url && (
                                    <Link
                                        href={logs.prev_page_url}
                                        className="inline-flex min-h-11 items-center rounded-[var(--radius-button)] border border-laz-gold/40 bg-laz-cream px-4 font-semibold text-laz-forest"
                                    >
                                        Sebelumnya
                                    </Link>
                                )}
                                {logs.next_page_url && (
                                    <Link
                                        href={logs.next_page_url}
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
