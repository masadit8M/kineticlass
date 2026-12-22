import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AGE_GROUPS, MOOD_OPTIONS, MOVEMENTS_BY_ID, SCORE_LEVELS } from '../data/movements';
import CurriculumCatalog from './CurriculumCatalog';
import StudentEvalModal from './StudentEvalModal';
import {
  BookOpen, Calendar, Camera, CheckCircle2, Clock, Copy,
  MapPin, Play, Sparkles, Users, ChevronRight
} from 'lucide-react';

export default function CoachDashboard() {
  const { currentUser, users, students, sessions, toggleSessionMovementDone, submitStudentEvaluation, showToast } = useApp();

  const [tab, setTab] = useState('sessions'); // 'sessions' | 'curriculum'
  const [showAllSessions, setShowAllSessions] = useState(false);

  const visibleSessions = showAllSessions
    ? sessions
    : sessions.filter(s => s.coachId === currentUser.id);

  const [selectedSessionId, setSelectedSessionId] = useState(() => visibleSessions[0]?.id || sessions[0]?.id);
  const activeSession = visibleSessions.find(s => s.id === selectedSessionId) || visibleSessions[0] || sessions[0];

  const [evalTargetStudentId, setEvalTargetStudentId] = useState(null);
  const [previewGifMovement, setPreviewGifMovement] = useState(null);

  const copyWhatsAppReport = (ses, stu, part) => {
    const moodObj = MOOD_OPTIONS.find(m => m.id === part.mood);
    const lines = [
      `*REPORT KINETICLASS — ${stu.name.toUpperCase()}* 🌟`,
      `Sesi: ${ses.title}`,
      `Jadwal: ${ses.dayLabel} • ${ses.startTime} (${ses.durationMinutes} menit)`,
      `Kehadiran: ${part.attendance.toUpperCase()}`,
      moodObj ? `Mood Anak: ${moodObj.emoji} ${moodObj.label}` : '',
      '',
      '*Gerakan & Evaluasi:*',
      ...(part.completedProgramIds || []).map(mid => {
        const mv = MOVEMENTS_BY_ID[mid];
        const lv = SCORE_LEVELS.find(l => l.value === (part.scores?.[mid] || 3));
        return mv ? `• ${mv.title}: ${lv?.emoji} ${lv?.short}` : '';
      }),
      '',
      `*Catatan Coach:* ${part.coachNote || '-'}`,
      '',
      'Silakan login ke *Dashboard Orang Tua KinetiClass* untuk melihat grafik progres, foto sesi & GIF latihan di rumah!'
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n'));
    showToast(`Ringkasan WA untuk ${stu.name} berhasil disalin!`);
  };

  const activeAgeMeta = activeSession
    ? AGE_GROUPS.find(g => g.id === activeSession.ageGroup) || AGE_GROUPS[0]
    : AGE_GROUPS[0];

  const evalStudent = evalTargetStudentId ? students.find(s => s.id === evalTargetStudentId) : null;
  const evalParticipant = evalTargetStudentId && activeSession
    ? activeSession.participants.find(p => p.studentId === evalTargetStudentId)
    : null;

  return (
    <div className="space-y-6">
      {/* Top Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('sessions')}
            className={`px-4 py-2.5 rounded-xl font-display font-extrabold text-sm border-2 border-[#4A3428] flex items-center gap-2 cursor-pointer transition ${
              tab === 'sessions' ? 'bg-[#1D9A8E] text-white shadow-[0_3px_0_#4A3428]' : 'bg-white text-[#4A3428]'
            }`}
          >
            <Users className="w-4 h-4" /> Sesi Mengajar & Evaluasi Anak
          </button>
          <button
            type="button"
            onClick={() => setTab('curriculum')}
            className={`px-4 py-2.5 rounded-xl font-display font-extrabold text-sm border-2 border-[#4A3428] flex items-center gap-2 cursor-pointer transition ${
              tab === 'curriculum' ? 'bg-[#F47B38] text-white shadow-[0_3px_0_#4A3428]' : 'bg-white text-[#4A3428]'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Katalog 32 Kurikulum GIF
          </button>
        </div>

        {tab === 'sessions' && (
          <label className="inline-flex items-center gap-2 text-xs font-bold bg-white px-3 py-2 rounded-xl border-2 border-[#DFD2BC] cursor-pointer">
            <input
              type="checkbox"
              checked={showAllSessions}
              onChange={e => setShowAllSessions(e.target.checked)}
              className="accent-[#1D9A8E] w-4 h-4"
            />
            Tampilkan semua sesi studio ({sessions.length})
          </label>
        )}
      </div>

      {/* TAB 1: SESI MENGAJAR + BUTTON NAMA ANAK */}
      {tab === 'sessions' && visibleSessions.length === 0 && (
        <div className="kc-card p-10 text-center space-y-2">
          <Calendar className="w-9 h-9 text-[#F47B38] mx-auto" />
          <h3 className="font-display font-black text-lg text-[#4A3428]">Belum Ada Sesi yang Ditugaskan</h3>
          <p className="text-sm text-[#7D6658] max-w-md mx-auto">
            Saat ini belum ada jadwal sesi untuk <strong>{currentUser.fullName}</strong>. Admin dapat membuat jadwal sesi dan memasukkan peserta di tab <strong>Manajemen Sesi</strong>.
          </p>
        </div>
      )}

      {tab === 'sessions' && visibleSessions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar: Daftar Jadwal Sesi (Hari/Tgl + Durasi) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-display font-black text-base text-[#4A3428] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#F47B38]" /> Jadwal Sesi ({visibleSessions.length})
            </h3>
            {visibleSessions.map(ses => {
              const ag = AGE_GROUPS.find(g => g.id === ses.ageGroup) || AGE_GROUPS[0];
              const isAct = activeSession?.id === ses.id;
              const pub = ses.participants.filter(p => p.reportPublished).length;
              const coachObj = users.find(u => u.id === ses.coachId);
              return (
                <button
                  key={ses.id}
                  type="button"
                  onClick={() => setSelectedSessionId(ses.id)}
                  className={`w-full text-left p-4 rounded-2xl border-2.5 transition cursor-pointer ${
                    isAct
                      ? 'bg-white border-[#4A3428] shadow-[0_4px_0_#1D9A8E]'
                      : 'bg-white/80 border-[#E5D9C4] hover:border-[#4A3428]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span style={{ backgroundColor: ag.color }} className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white border border-[#4A3428]">
                      {ag.label}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#136B63] bg-[#E2F7F4] px-2 py-0.5 rounded-full">
                      {pub}/{ses.participants.length} Report
                    </span>
                  </div>
                  <p className="font-display font-black text-sm text-[#4A3428] leading-snug">{ses.title}</p>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-[#7D6658]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#F47B38]" /> {ses.dayLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#1D9A8E]" /> {ses.startTime} ({ses.durationMinutes} mnt)
                    </span>
                  </div>
                  {showAllSessions && (
                    <p className="text-[11px] text-[#9A8273] mt-1">Coach: {coachObj?.fullName}</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Main Active Session Panel */}
          {activeSession && (
            <div className="lg:col-span-8 space-y-5">
              {/* Banner Info Hari/Tgl & Durasi Sesi */}
              <div className="kc-card p-5 bg-gradient-to-r from-white via-[#FFFDF8] to-[#E9F9F6]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span style={{ backgroundColor: activeAgeMeta.color }} className="px-3 py-0.5 rounded-full text-xs font-extrabold text-white border-2 border-[#4A3428]">
                        {activeAgeMeta.label} • {activeAgeMeta.className}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#FFF0E4] text-[#B84D12] border border-[#F47B38]">
                        Durasi {activeSession.durationMinutes} Menit
                      </span>
                    </div>
                    <h2 className="font-display font-black text-xl sm:text-2xl text-[#4A3428]">
                      {activeSession.title}
                    </h2>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs font-bold text-[#745D4F]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-[#F47B38]" /> {activeSession.dayLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#1D9A8E]" /> Mulai {activeSession.startTime} WIB
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-[#E85D4A]" /> {activeSession.location}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION A: BUTTON NAMA ANAK PESERTA SESI (KLIK UNTUK ISI EVALUASI + FOTO + SUBMIT) */}
              <div className="kc-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-black text-lg text-[#4A3428] flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#F47B38]" /> Peserta Sesi — Klik Nama Anak untuk Evaluasi & Kirim Report
                    </h3>
                    <p className="text-xs text-[#7D6658]">
                      Klik tombol nama peserta untuk memilih program gerak, skala penilaian 1–4, mood, catatan coach, upload foto & langsung submit ke Dashboard Orang Tua.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeSession.participants.map(part => {
                    const stu = students.find(s => s.id === part.studentId);
                    if (!stu) return null;
                    const moodObj = MOOD_OPTIONS.find(m => m.id === part.mood);
                    return (
                      <div
                        key={part.studentId}
                        className={`rounded-2xl border-2.5 p-3.5 transition flex flex-col justify-between gap-3 ${
                          part.reportPublished
                            ? 'bg-[#F0FDF9] border-[#1D9A8E]'
                            : 'bg-[#FFFBF2] border-[#4A3428]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEvalTargetStudentId(stu.id)}
                          className="w-full text-left flex items-center justify-between gap-3 group cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              style={{ backgroundColor: stu.avatarColor }}
                              className="w-12 h-12 rounded-2xl border-2 border-[#4A3428] text-white font-display font-black text-lg flex items-center justify-center shrink-0 group-hover:scale-105 transition"
                            >
                              {stu.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-black text-base text-[#4A3428] group-hover:text-[#1D9A8E] truncate">
                                {stu.name}
                              </p>
                              <p className="text-xs font-semibold text-[#7D6658]">
                                {stu.ageText} • {stu.parentName}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                {part.reportPublished ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1D9A8E] text-white text-[10px] font-extrabold">
                                    <CheckCircle2 className="w-3 h-3" /> Report Terkirim
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F47B38] text-white text-[10px] font-extrabold">
                                    Klik untuk Evaluasi
                                  </span>
                                )}
                                {part.photos?.length > 0 && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white border border-[#DFD2BC] text-[10px] font-bold">
                                    <Camera className="w-3 h-3 text-[#F47B38]" /> {part.photos.length} Foto
                                  </span>
                                )}
                                {part.reportPublished && moodObj && (
                                  <span className="text-xs" title={moodObj.label}>{moodObj.emoji}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-[#4A3428] shrink-0 group-hover:translate-x-1 transition" />
                        </button>

                        <div className="flex gap-2 pt-2 border-t border-[#E5DCC9]">
                          <button
                            type="button"
                            onClick={() => setEvalTargetStudentId(stu.id)}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold border-2 border-[#4A3428] cursor-pointer transition ${
                              part.reportPublished
                                ? 'bg-white text-[#4A3428] hover:bg-[#FDF8EE]'
                                : 'bg-[#F47B38] text-white hover:bg-[#E26925]'
                            }`}
                          >
                            {part.reportPublished ? 'Edit Evaluasi / Foto' : 'Isi Evaluasi + Foto →'}
                          </button>
                          {part.reportPublished && (
                            <button
                              type="button"
                              onClick={() => copyWhatsAppReport(activeSession, stu, part)}
                              className="py-2 px-3 rounded-xl text-xs font-extrabold bg-[#E2F7F4] text-[#136B63] border-2 border-[#1D9A8E] hover:bg-[#CCF0EB] inline-flex items-center gap-1 cursor-pointer"
                              title="Salin Ringkasan WA"
                            >
                              <Copy className="w-3.5 h-3.5" /> WA
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SECTION B: RUNDOWN KURIKULUM GERAKAN SESI (GIF LOOP) */}
              <div className="kc-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-black text-lg text-[#4A3428]">
                    Rundown Kurikulum GIF Sesi Ini ({activeSession.completedMovements.length}/{activeSession.movementIds.length} selesai)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeSession.movementIds.map((mid, idx) => {
                    const mv = MOVEMENTS_BY_ID[mid];
                    if (!mv) return null;
                    const done = activeSession.completedMovements.includes(mid);
                    return (
                      <div
                        key={mid}
                        className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition ${
                          done ? 'bg-[#F0FDF9] border-[#1D9A8E]' : 'bg-[#FDF8EE] border-[#DFD2BC]'
                        }`}
                      >
                        <img
                          src={mv.gif}
                          alt={mv.title}
                          onClick={() => setPreviewGifMovement(mv)}
                          className="w-20 h-20 rounded-xl border-2 border-[#4A3428] bg-white object-cover shrink-0 cursor-pointer hover:scale-105 transition"
                        />
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-extrabold uppercase text-[#1D9A8E]">
                            Pos {idx + 1} • {mv.code} ({mv.durationSec} dtk)
                          </span>
                          <p className="font-display font-extrabold text-sm text-[#4A3428] leading-snug">
                            {mv.title}
                          </p>
                          <p className="text-[11px] text-[#7D6658] truncate">{mv.equipment}</p>
                          <div className="flex gap-1.5 mt-2">
                            <button
                              type="button"
                              onClick={() => toggleSessionMovementDone(activeSession.id, mid)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer ${
                                done
                                  ? 'bg-[#1D9A8E] text-white border-[#4A3428]'
                                  : 'bg-white text-[#4A3428] border-[#C9BBA3]'
                              }`}
                            >
                              {done ? '✓ Selesai' : 'Tandai Selesai'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewGifMovement(mv)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#FFF0E4] text-[#B84D12] border border-[#F47B38] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3" /> Demo
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: KATALOG LENGKAP 28 KURIKULUM GIF */}
      {tab === 'curriculum' && <CurriculumCatalog />}

      {/* Modal Evaluasi Anak */}
      {evalStudent && evalParticipant && activeSession && (
        <StudentEvalModal
          session={activeSession}
          student={evalStudent}
          participant={evalParticipant}
          onClose={() => setEvalTargetStudentId(null)}
          onSubmit={payload => submitStudentEvaluation(activeSession.id, evalStudent.id, payload)}
        />
      )}

      {/* Quick GIF Demo Modal */}
      {previewGifMovement && (
        <div
          onClick={() => setPreviewGifMovement(null)}
          className="fixed inset-0 z-50 bg-[#4A3428]/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div onClick={e => e.stopPropagation()} className="kc-card max-w-md w-full overflow-hidden bg-white">
            <img src={previewGifMovement.gif} alt={previewGifMovement.title} className="w-full h-auto block" />
            <div className="p-4 space-y-2">
              <h4 className="font-display font-black text-lg text-[#4A3428]">{previewGifMovement.title}</h4>
              <p className="text-xs font-bold text-[#B91C1C] bg-[#FEF2F2] p-2.5 rounded-xl border border-[#FCA5A5]">
                ⚠️ Keamanan: {previewGifMovement.safetyCue}
              </p>
              <button
                type="button"
                onClick={() => setPreviewGifMovement(null)}
                className="w-full kc-btn-primary py-2.5 rounded-xl text-sm font-extrabold cursor-pointer"
              >
                Tutup Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
