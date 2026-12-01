import type { KategoriInduk } from '@/types/database';

export const KATEGORI_INDUK_LABELS: Record<KategoriInduk, string> = {
    ZAKAT: 'Zakat',
    INFAK_SEDEKAH: 'Infak & Sedekah',
    WAKAF: 'Wakaf',
};

export const KATEGORI_BADGE_STYLES: Record<KategoriInduk, string> = {
    ZAKAT: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35',
    INFAK_SEDEKAH: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    WAKAF: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/35',
};

export function formatRupiah(nominal: string | number): string {
    const value = typeof nominal === 'number' ? nominal : Number(nominal);
    if (Number.isNaN(value)) {
        return 'Rp 0';
    }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

export function formatTanggalId(dateStr: string | null): string {
    if (!dateStr) {
        return '-';
    }
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) {
        return dateStr;
    }
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}
