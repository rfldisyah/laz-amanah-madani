import { Printer } from 'lucide-react';
import type { Pengguna } from '@/types/database';

export interface PrintReportMeta {
    title: string;
    subtitle?: string;
    filterSummary?: string;
    leftSignerTitle?: string;
    rightSignerTitle?: string;
}

export function PrintButton({
    label = 'Cetak / PDF',
    className = '',
}: {
    label?: string;
    className?: string;
}) {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            aria-label={label}
            title={label}
            className={`print:hidden inline-flex min-h-10 sm:min-h-11 items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-[var(--radius-button)] border border-laz-gold/55 bg-laz-gold/20 text-laz-forest hover:bg-laz-forest hover:text-laz-surface hover:border-laz-forest active:scale-[0.98] text-xs sm:text-sm font-semibold transition-all shrink-0 ${className}`}
        >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
        </button>
    );
}

export function PrintReportHeader({
    meta,
    user,
}: {
    meta: PrintReportMeta;
    user: Pengguna | null;
}) {
    const printedAt = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date());

    return (
        <header className="hidden print:block border-b-2 border-[#1E3B2F] pb-3.5 mb-5 text-[#1E3B2F]">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6B53]">
                        Lembaga Amil Zakat • Kota Pekanbaru
                    </p>
                    <h1 className="mt-0.5 text-lg font-bold tracking-tight text-[#1E3B2F]">
                        LAZ AMANAH MADANI KOTA PEKANBARU
                    </h1>
                    <p className="text-[11px] text-[#4B5563]">
                        Jl. Jend. Sudirman No. 123, Kota Pekanbaru, Riau • Sistem Informasi ZISWAF Terintegrasi
                    </p>
                </div>
                <div className="text-right text-[11px] text-[#4B5563] shrink-0">
                    <p className="font-semibold text-[#1E3B2F]">Dokumen Operasional Resmi</p>
                    <p>Dicetak: {printedAt} WIB</p>
                    {user && (
                        <p>
                            Petugas: <span className="font-medium text-[#1E3B2F]">{user.nama_lengkap}</span>
                        </p>
                    )}
                </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#C8B48A]/60 flex items-baseline justify-between gap-4">
                <div>
                    <h2 className="text-base font-bold text-[#1E3B2F]">{meta.title}</h2>
                    {meta.subtitle && (
                        <p className="text-xs text-[#4B5563] mt-0.5">{meta.subtitle}</p>
                    )}
                </div>
                {meta.filterSummary && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-[#C8B48A] text-[#1E3B2F] shrink-0">
                        {meta.filterSummary}
                    </span>
                )}
            </div>
        </header>
    );
}

export function PrintReportFooter({
    meta,
    user,
}: {
    meta: PrintReportMeta;
    user: Pengguna | null;
}) {
    const tanggalId = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    return (
        <footer className="hidden print:grid grid-cols-2 gap-8 mt-8 pt-4 border-t border-[#C8B48A]/60 text-xs text-[#1E3B2F] print-avoid-break">
            <div className="text-center">
                <p className="text-[#4B5563]">{meta.leftSignerTitle ?? 'Dicetak oleh,'}</p>
                <div className="h-14" />
                <p className="font-bold underline underline-offset-4">
                    {user?.nama_lengkap ?? 'Staf Operasional'}
                </p>
                <p className="text-[11px] text-[#4B5563] mt-0.5">
                    {user?.jabatan ?? 'LAZ Amanah Madani'}
                </p>
            </div>
            <div className="text-center">
                <p className="text-[#4B5563]">
                    Pekanbaru, {tanggalId}
                </p>
                <p className="text-[#4B5563]">
                    {meta.rightSignerTitle ?? 'Mengetahui, Pimpinan / Manajer Penyaluran'}
                </p>
                <div className="h-10" />
                <p className="font-bold underline underline-offset-4">
                    Drs. H. Hendra Gunawan
                </p>
                <p className="text-[11px] text-[#4B5563] mt-0.5">
                    Manajer Penyaluran &amp; Kepatuhan Syariah
                </p>
            </div>
        </footer>
    );
}
