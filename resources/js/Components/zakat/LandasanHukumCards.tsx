import { BookOpen, Scale } from 'lucide-react';

const DALIL_SYARIAT = [
    {
        sumber: 'QS. At-Taubah [9]: 103',
        ringkasan:
            'Perintah mengambil zakat dari sebagian harta untuk membersihkan dan menyucikan jiwa muzaki serta menumbuhkan keberkahan harta.',
    },
    {
        sumber: 'QS. At-Taubah [9]: 60',
        ringkasan:
            'Penetapan 8 golongan (Asnaf) yang berhak menerima zakat: Fakir, Miskin, Amil, Muallaf, Riqab, Gharimin, Fisabilillah, dan Ibnu Sabil.',
    },
    {
        sumber: 'QS. Al-Baqarah [2]: 43 & 267',
        ringkasan:
            'Kewajiban menegakkan shalat, menunaikan zakat, serta menginfakkan sebagian dari hasil usaha dan rezeki yang baik.',
    },
] as const;

const DASAR_HUKUM_NEGARA = [
    {
        pasal: 'UUD 1945 Pasal 29 Ayat (1) & (2)',
        ringkasan:
            'Negara berdasar atas Ketuhanan Yang Maha Esa dan menjamin kemerdekaan tiap penduduk untuk beribadat menurut agamanya, termasuk menunaikan zakat.',
    },
    {
        pasal: 'UUD 1945 Pasal 34 Ayat (1)',
        ringkasan:
            'Fakir miskin dan anak-anak yang terlantar dipelihara oleh negara, selaras dengan peran zakat dalam pengentasan kemiskinan.',
    },
    {
        pasal: 'UU No. 23 Tahun 2011 & PP No. 14 Tahun 2014',
        ringkasan:
            'Mengatur pengelolaan zakat oleh BAZNAS dan Lembaga Amil Zakat (LAZ) secara terkoordinasi, transparan, akuntabel, serta terpisah antar-akad.',
    },
] as const;

export default function LandasanHukumCards() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            {/* Landasan Syariat Islam */}
            <article className="rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-forest text-laz-cream p-5 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-laz-gold/25">
                    <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-[var(--radius-button)] bg-laz-forest-hover border border-laz-gold/35 flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4 text-laz-gold" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-laz-gold">
                                Dalil Al-Qur&apos;an
                            </p>
                            <h3 className="text-base sm:text-lg font-bold text-laz-surface">
                                Landasan Syariat Islam
                            </h3>
                        </div>
                    </div>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm">
                    {DALIL_SYARIAT.map((item) => (
                        <li
                            key={item.sumber}
                            className="rounded-[var(--radius-button)] bg-laz-forest-hover/80 border border-laz-gold/25 p-3.5"
                        >
                            <p className="font-semibold text-laz-gold">{item.sumber}</p>
                            <p className="mt-1 text-laz-cream/85 leading-relaxed">
                                {item.ringkasan}
                            </p>
                        </li>
                    ))}
                </ul>
            </article>

            {/* Dasar Hukum UUD 1945 & UU */}
            <article className="rounded-[var(--radius-card)] border border-laz-gold/40 bg-laz-cream/55 p-5 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-laz-gold/25">
                    <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/40 flex items-center justify-center shrink-0">
                            <Scale className="w-4 h-4 text-laz-forest" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-laz-sage">
                                Konstitusi &amp; Regulasi RI
                            </p>
                            <h3 className="text-base sm:text-lg font-bold text-laz-forest">
                                Dasar Hukum dalam UUD &amp; UU
                            </h3>
                        </div>
                    </div>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm">
                    {DASAR_HUKUM_NEGARA.map((item) => (
                        <li
                            key={item.pasal}
                            className="rounded-[var(--radius-button)] bg-laz-surface border border-laz-gold/30 p-3.5"
                        >
                            <p className="font-semibold text-laz-forest">{item.pasal}</p>
                            <p className="mt-1 text-laz-muted leading-relaxed">
                                {item.ringkasan}
                            </p>
                        </li>
                    ))}
                </ul>
            </article>
        </div>
    );
}
