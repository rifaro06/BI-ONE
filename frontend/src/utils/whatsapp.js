const REQUIRED_DOC_TYPES = ['kk', 'akta_kelahiran', 'rapor', 'pas_foto'];

const DOC_LABELS = {
  kk: 'Kartu Keluarga (KK)',
  akta_kelahiran: 'Akta Kelahiran',
  rapor: 'Rapor / Nilai Terakhir',
  pas_foto: 'Pas Foto 3x4',
  ijazah_skl: 'Ijazah / SKL',
  sertifikat_prestasi: 'Sertifikat Prestasi',
};

/**
 * Mengubah nomor telepon Indonesia (08xx / +62xx / bertanda hubung) menjadi format wa.me (62xx).
 */
export function normalizeWhatsAppNumber(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  return `62${digits}`;
}

/**
 * Menghitung kesiapan biodata dan kelengkapan 4 dokumen wajib calon siswa.
 */
export function getPpdbReadiness(registration) {
  const docs = registration?.documents || [];
  const uploadedTypes = new Set(docs.map((d) => d.document_type));
  const requiredUploadedCount = REQUIRED_DOC_TYPES.filter((type) => uploadedTypes.has(type)).length;
  const biodataReady = Boolean(registration?.full_name && registration?.nisn && registration?.nik);

  return {
    biodataReady,
    requiredUploadedCount,
    requiredTotal: REQUIRED_DOC_TYPES.length,
    allRequiredDocsReady: requiredUploadedCount === REQUIRED_DOC_TYPES.length,
    docs,
  };
}

/**
 * Menyusun pesan WhatsApp konfirmasi / pengingat pendaftaran PPDB untuk admin sekolah.
 */
export function buildPpdbWhatsAppMessage(registration, user) {
  const { requiredUploadedCount, requiredTotal, docs } = getPpdbReadiness(registration);
  const schoolName = registration?.school_profile?.school_name || 'SMP/SMK Bina Ikhwani Bogor';
  const schoolLevel = registration?.school_profile?.school_level || '-';
  const majorLine = registration?.major?.name ? `Kompetensi Keahlian: ${registration.major.name}\n` : '';
  const docNames = docs.length
    ? docs.map((d) => `- ${DOC_LABELS[d.document_type] || d.document_type} (${d.original_name})`).join('\n')
    : '- Belum ada berkas terunggah';

  return (
    `Assalamu'alaikum warahmatullahi wabarakatuh.\n` +
    `Yth. Panitia/Admin PPDB ${schoolName},\n\n` +
    `Saya calon peserta didik baru ingin mengirim pengingat dan konfirmasi pengisian data PPDB melalui portal BI ONE:\n` +
    `- Nama Lengkap: ${registration?.full_name || user?.name || '-'}\n` +
    `- Nomor Pendaftaran: ${registration?.registration_number || 'Draf (Belum Kirim Final)'}\n` +
    `- Jenjang Tujuan: ${schoolLevel} (${schoolName})\n` +
    `${majorLine}` +
    `- NISN: ${registration?.nisn || '-'}\n` +
    `- Asal Sekolah: ${registration?.origin_school || '-'}\n` +
    `- Orang Tua/Wali: ${registration?.parent_name || '-'} (${registration?.parent_phone || user?.phone || '-'})\n` +
    `- Status Portal: ${registration?.status || 'draft'}\n` +
    `- Kelengkapan Berkas Wajib: ${requiredUploadedCount}/${requiredTotal} berkas\n` +
    `${docNames}\n\n` +
    `Mohon bantuannya untuk pemeriksaan dan verifikasi pendaftaran saya. Terima kasih.`
  );
}

/**
 * Membuat URL wa.me siap buka dengan pesan terenkode.
 */
export function buildWhatsAppUrl(phone, message) {
  const normalized = normalizeWhatsAppNumber(phone);
  if (!normalized) return '';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
