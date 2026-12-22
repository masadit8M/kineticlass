import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AGE_GROUPS, DOMAIN_LABELS, MOOD_OPTIONS, MOVEMENTS_BY_ID, SCORE_LEVELS } from '../data/movements';
import {
  Award, Calendar, Camera, CheckCircle2, Clock, Copy,
  Home, MessageSquareHeart, Printer, Sparkles, TrendingUp, X
} from 'lucide-react';

export default function ParentDashboard() {
  const { currentUser, users, students, sessions, showToast } = useApp();
  const student = students.find(s => s.id === currentUser.studentId);

  const [zoomPhoto, setZoomPhoto] = useState(null);

  // All sessions where this child is enrolled & report has been published (newest first!)
  const childSessions = useMemo(() => {
    if (!student) return [];
    return sessions
      .map(ses => {
        const part = ses.participants.find(p => p.studentId === student.id);
        if (!part) return null;
        return { session: ses, participant: part };
      })
      .filter(Boolean)
      .sort((a, b) => (b.session.date || '').localeCompare(a.session.date || ''));
  }, [sessions, student]);

  const publishedSessions = childSessions.filter(item => item.participant.reportPublished);
  const [selectedSessionId, setSelectedSessionId] = useState(() => publishedSessions[0]?.session.id || childSessions[0]?.session.id);

  const activeItem =
    childSessions.find(i => i.session.id === selectedSessionId) ||
    publishedSessions[0] ||
    childSessions[0] ||
    null;

  // Dynamic 4-Domain Motoric Progress Calculation across all published sessions!
  const domainStats = useMemo(() => {
    const sums = { gross: [], balance: [], agility: [], coordination: [] };
    publishedSessions.forEach(({ participant }) => {
      Object.entries(participant.scores || {}).forEach(([mid, val]) => {
        const mv = MOVEMENTS_BY_ID[mid];
        if (mv && sums[mv.domainKey]) sums[mv.domainKey].push(val);
      });
    });
    return Object.entries(DOMAIN_LABELS).map(([key, label]) => {
      const arr = sums[key];
      const avg = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
      return { key, label, avg, pct: Math.round((avg / 4) * 100), count: arr.length };
    });
  }, [publishedSessions]);

  if (!student) {
    return (
      <div className="kc-card p-8 text-center">
        <p className="font-bold text-[#7D6658]">Akun orang tua ini belum terhubung ke data peserta anak.</p>
      </div>
    );
  }

  const agMeta = AGE_GROUPS.find(g => g.id === student.ageGroup) || AGE_GROUPS[0];
  const totalMovementsDone = publishedSessions.reduce(
    (sum, item) => sum + (item.participant.completedProgramIds?.length || 0),
    0
  );

  const copySummaryWA = () => {
    if (!activeItem) return;
    const { session: ses, participant: part } = activeItem;
    const moodObj = MOOD_OPTIONS.find(m => m.id === part.mood);
    const text = [
      `*LAPORAN PERKEMBANGAN KINETICLASS — ${student.name}* 🌟`,
      `Sesi: ${ses.title}`,
      `Tanggal: ${ses.dayLabel} (${ses.startTime}, ${ses.durationMinutes} mnt)`,
      `Mood: ${moodObj ? `${moodObj.emoji} ${moodObj.label}` : '-'}`,
      '',
      '*Evaluasi Gerakan:*',
      ...(part.completedProgramIds || []).map(mid => {
        const mv = MOVEMENTS_BY_ID[mid];
        const lv = SCORE_LEVELS.find(l => l.value === (part.scores?.[mid] || 3));
        return mv ? `• ${mv.title}: ${lv?.emoji} ${lv?.short}` : '';
      }),
      '',
      `*Catatan Coach:* ${part.coachNote}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    showToast('Ringkasan report berhasil disalin untuk dibagikan ke WhatsApp!');
  };

  return (
    <div className="space-y-6">
      {/* Hero Profile Banner Anak */}
      <div className="kc-card p-5 sm:p-6 bg-gradient-to-r from-[#FFF9EC] via-[#FFFFFF] to-[#E2F7F4]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              style={{ backgroundColor: student.avatarColor }}
              className="w-16 h-16 rounded-2xl border-2.5 border-[#4A3428] text-white font-display font-black text-2xl flex items-center justify-center shadow-[0_3px_0_#4A3428]"
            >
              {student.name.charAt(0)}
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D9A8E]">
                Dashboard Orang Tua • {currentUser.fullName}
              </p>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#4A3428]">
                {student.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span style={{ backgroundColor: agMeta.color }} className="px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white border border-[#4A3428]">
                  {student.ageText} • {agMeta.className}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white border border-[#DFD2BC]">
                  {publishedSessions.length} Sesi Selesai
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]">
                  🏆 {totalMovementsDone} Gerakan Dikuasai
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={copySummaryWA}
              className="kc-btn-primary px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-4 h-4" /> Salin Ringkasan WA
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white border-2 border-[#4A3428] hover:bg-[#FDF8EE] flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak / PDF
            </button>
          </div>
        </div>
      </div>

      {/* Grafik Perkembangan 4 Domain Motorik */}
      <div className="kc-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-black text-lg text-[#4A3428] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#1D9A8E]" /> Grafik Perkembangan Motorik {student.name.split(' ')[0]}
          </h3>
          <span className="text-xs font-bold text-[#7D6658]">Akumulasi dari {publishedSessions.length} sesi terevaluasi</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {domainStats.map((d, idx) => {
            const barColors = ['#1D9A8E', '#F47B38', '#8B68C9', '#E85D4A'];
            const col = barColors[idx % barColors.length];
            const levelObj = SCORE_LEVELS.find(l => l.value === Math.round(d.avg)) || SCORE_LEVELS[0];
            return (
              <div key={d.key} className="p-3.5 rounded-2xl bg-[#FDF8EE] border-2 border-[#E8DCC7] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#4A3428]">{d.label}</span>
                  <span className="font-display font-black text-sm" style={{ color: col }}>
                    {d.count > 0 ? `${d.avg.toFixed(1)} / 4` : 'Belum dinilai'}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-white border border-[#DFD2BC] overflow-hidden">
                  <div
                    style={{ width: `${d.pct}%`, backgroundColor: col }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
                <p className="text-[11px] font-bold text-[#7D6658]">
                  {d.count > 0 ? `${levelObj.emoji} ${levelObj.short} (${d.count} gerak)` : 'Menunggu evaluasi sesi'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Riwayat Sesi + Detail Evaluasi */}
      {childSessions.length === 0 ? (
        <div className="kc-card p-10 text-center space-y-2">
          <Sparkles className="w-9 h-9 text-[#F47B38] mx-auto" />
          <h3 className="font-display font-black text-lg text-[#4A3428]">
            Selamat Datang di Dashboard {student.name}!
          </h3>
          <p className="text-sm text-[#7D6658] max-w-lg mx-auto">
            Akun Orang Tua sudah aktif. Begitu Admin menjadwalkan sesi dan Pengajar mensubmit evaluasi beserta foto sesi, seluruh laporan perkembangan &amp; GIF latihan di rumah akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daftar Sesi yang Pernah Diikuti */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="font-display font-black text-base text-[#4A3428] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#F47B38]" /> Sesi yang Diikuti ({childSessions.length})
          </h3>
          {childSessions.map(({ session: ses, participant: part }) => {
            const act = activeItem?.session.id === ses.id;
            const moodObj = MOOD_OPTIONS.find(m => m.id === part.mood);
            return (
              <button
                key={ses.id}
                type="button"
                onClick={() => setSelectedSessionId(ses.id)}
                className={`w-full text-left p-4 rounded-2xl border-2.5 transition cursor-pointer ${
                  act ? 'bg-white border-[#4A3428] shadow-[0_4px_0_#F47B38]' : 'bg-white/80 border-[#E5D9C4] hover:border-[#4A3428]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-extrabold text-[#F47B38]">{ses.dayLabel}</span>
                  {part.reportPublished ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[10px] font-extrabold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Report Siap
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold">
                      Menunggu Coach
                    </span>
                  )}
                </div>
                <p className="font-display font-black text-sm text-[#4A3428]">{ses.title}</p>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] font-bold text-[#7D6658]">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {ses.startTime} ({ses.durationMinutes} mnt)</span>
                  {part.reportPublished && moodObj && (
                    <span>• {moodObj.emoji} {moodObj.label}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Detail Report Sesi Terpilih */}
        {activeItem && (
          <div className="lg:col-span-8 space-y-5">
            {!activeItem.participant.reportPublished ? (
              <div className="kc-card p-8 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-[#F47B38] mx-auto" />
                <h4 className="font-display font-black text-lg">Report Sesi Belum Dipublikasikan</h4>
                <p className="text-sm text-[#7D6658]">
                  Pengajar sedang menyiapkan evaluasi untuk sesi <strong>{activeItem.session.title}</strong>. Begitu pengajar menekan Submit, laporan lengkap & foto sesi akan langsung tampil di sini!
                </p>
              </div>
            ) : (
              <>
                {/* Header Sesi + Mood + Catatan Coach */}
                <div className="kc-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-[#1D9A8E]">
                        {activeItem.session.dayLabel} • {activeItem.session.startTime} WIB ({activeItem.session.durationMinutes} menit)
                      </p>
                      <h3 className="font-display font-black text-xl text-[#4A3428] mt-0.5">
                        {activeItem.session.title}
                      </h3>
                      <p className="text-xs text-[#7D6658] mt-0.5">
                        Pengajar: <strong>{users.find(u => u.id === activeItem.session.coachId)?.fullName || '-'}</strong> • Dipublikasikan: {activeItem.participant.publishedAt}
                      </p>
                    </div>
                    {(() => {
                      const m = MOOD_OPTIONS.find(x => x.id === activeItem.participant.mood);
                      return m ? (
                        <div style={{ backgroundColor: m.bg, color: m.color }} className="px-3.5 py-2 rounded-2xl border-2 border-[#4A3428] text-xs font-extrabold flex items-center gap-1.5">
                          <span className="text-lg">{m.emoji}</span>
                          <div>
                            <p className="text-[10px] opacity-80 uppercase">Mood Anak</p>
                            <p>{m.label}</p>
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>

                  {/* Catatan Personal Coach */}
                  <div className="p-4 rounded-2xl bg-[#FFF9EC] border-2 border-[#F7C948] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#B45309]">
                      <MessageSquareHeart className="w-4 h-4" /> Catatan Evaluasi Coach
                    </div>
                    <p className="text-sm font-semibold text-[#4A3428] leading-relaxed">
                      "{activeItem.participant.coachNote}"
                    </p>
                  </div>
                </div>

                {/* Gerakan yang Dikerjakan & Evaluasinya */}
                <div className="kc-card p-5 space-y-4">
                  <h4 className="font-display font-black text-lg text-[#4A3428] flex items-center gap-2">
                    <Award className="w-5 h-5 text-[#F47B38]" /> Gerakan yang Dikerjakan & Hasil Evaluasi
                  </h4>
                  <div className="space-y-3">
                    {(activeItem.participant.completedProgramIds || []).map(mid => {
                      const mv = MOVEMENTS_BY_ID[mid];
                      if (!mv) return null;
                      const scoreVal = activeItem.participant.scores?.[mid] || 3;
                      const lv = SCORE_LEVELS.find(l => l.value === scoreVal) || SCORE_LEVELS[2];
                      return (
                        <div key={mid} className="p-3.5 rounded-2xl bg-[#FDF8EE] border-2 border-[#E8DCC7] flex flex-col sm:flex-row sm:items-center gap-3.5">
                          <img
                            src={mv.gif}
                            alt={mv.title}
                            className="w-20 h-20 rounded-xl border-2 border-[#4A3428] bg-white object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h5 className="font-display font-black text-base text-[#4A3428]">
                                {mv.title}
                              </h5>
                              <span
                                style={{ backgroundColor: lv.bg, borderColor: lv.color }}
                                className="px-3 py-1 rounded-full border-2 text-xs font-extrabold text-[#4A3428] inline-flex items-center gap-1"
                              >
                                {lv.emoji} {lv.short} ({lv.value}/4)
                              </span>
                            </div>
                            <p className="text-xs font-bold text-[#1D9A8E] mt-0.5">{mv.domain}</p>
                            <p className="text-xs text-[#7D6658] mt-1">{lv.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Galeri Foto Dokumentasi Sesi (Jika ada yang diupload Coach!) */}
                {activeItem.participant.photos?.length > 0 && (
                  <div className="kc-card p-5 space-y-3">
                    <h4 className="font-display font-black text-lg text-[#4A3428] flex items-center gap-2">
                      <Camera className="w-5 h-5 text-[#E85D4A]" /> Foto Dokumentasi Sesi ({activeItem.participant.photos.length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {activeItem.participant.photos.map(ph => (
                        <button
                          key={ph.id}
                          type="button"
                          onClick={() => setZoomPhoto(ph)}
                          className="rounded-2xl overflow-hidden border-2 border-[#4A3428] bg-[#FDF8EE] hover:scale-[1.02] transition cursor-pointer"
                        >
                          <img src={ph.url} alt={ph.caption} className="w-full h-36 object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rekomendasi GIF Latihan di Rumah */}
                {activeItem.participant.homePlayIds?.length > 0 && (
                  <div className="kc-card p-5 bg-[#F0FDF9] border-[#1D9A8E] space-y-4">
                    <div>
                      <h4 className="font-display font-black text-lg text-[#136B63] flex items-center gap-2">
                        <Home className="w-5 h-5" /> Rekomendasi GIF Latihan Seru di Rumah
                      </h4>
                      <p className="text-xs text-[#134E4A] font-medium">
                        Ajak {student.name.split(' ')[0]} bermain ulang 5 menit di rumah mengikuti animasi panduan aman ini:
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {activeItem.participant.homePlayIds.map(mid => {
                        const mv = MOVEMENTS_BY_ID[mid];
                        if (!mv) return null;
                        return (
                          <div key={mid} className="bg-white rounded-2xl border-2 border-[#4A3428] overflow-hidden">
                            <img src={mv.gif} alt={mv.title} className="w-full aspect-square object-contain bg-[#FDF8EE] border-b-2 border-[#EFE5D2]" />
                            <div className="p-3.5 space-y-1.5">
                              <h5 className="font-display font-black text-sm text-[#4A3428]">{mv.title}</h5>
                              <p className="text-xs text-[#134E4A] font-medium">💡 <strong>Tips Rumah:</strong> {mv.homeTip}</p>
                              <p className="text-[11px] text-[#9E2B1C]">⚠️ <strong>Keamanan:</strong> {mv.safetyCue}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
      )}

      {/* Lightbox Zoom Foto */}
      {zoomPhoto && (
        <div
          onClick={() => setZoomPhoto(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="relative max-w-2xl w-full">
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-white border-2 border-[#4A3428] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={zoomPhoto.url} alt={zoomPhoto.caption} className="w-full max-h-[82vh] object-contain rounded-2xl border-2 border-white bg-black" />
          </div>
        </div>
      )}
    </div>
  );
}
