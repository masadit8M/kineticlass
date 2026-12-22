import React, { useState } from 'react';
import { MOOD_OPTIONS, MOVEMENTS, MOVEMENTS_BY_ID, SCORE_LEVELS } from '../data/movements';
import { Camera, Check, CheckCircle2, Home, Plus, Send, Trash2, X } from 'lucide-react';

const QUICK_NOTES = [
  'Sangat antusias dan mengikuti aba-aba dengan ceria!',
  'Keseimbangan dan kontrol mendarat sudah jauh lebih stabil.',
  'Pola koordinasi tangan dan kaki makin mantap, teruskan latihan ringan di rumah!',
  'Berani mencoba tantangan baru dengan percaya diri.',
  'Perlu sedikit pendampingan di awal sesi, namun makin nyaman menjelang akhir kelas.'
];

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) { h = Math.round((h * maxSide) / w); w = maxSide; }
          else { w = Math.round((w * maxSide) / h); h = maxSide; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function StudentEvalModal({ session, student, participant, onClose, onSubmit }) {
  const [attendance, setAttendance] = useState(participant.attendance || 'hadir');
  const [completedProgramIds, setCompletedProgramIds] = useState(
    participant.completedProgramIds?.length ? participant.completedProgramIds : [...session.movementIds]
  );
  const [scores, setScores] = useState(() => {
    const base = { ...(participant.scores || {}) };
    session.movementIds.forEach(id => {
      if (!base[id]) base[id] = 3;
    });
    return base;
  });
  const [mood, setMood] = useState(participant.mood || 'antusias');
  const [coachNote, setCoachNote] = useState(participant.coachNote || '');
  const [homePlayIds, setHomePlayIds] = useState(
    participant.homePlayIds?.length ? participant.homePlayIds : session.movementIds.slice(0, 1)
  );
  const [photos, setPhotos] = useState(participant.photos || []);
  const [uploading, setUploading] = useState(false);

  const availableIds = Array.from(new Set([...session.movementIds, ...completedProgramIds]));
  const extraCatalog = MOVEMENTS.filter(m => !availableIds.includes(m.id));

  const toggleProgram = mid => {
    setCompletedProgramIds(prev => {
      if (prev.includes(mid)) return prev.filter(id => id !== mid);
      setScores(s => ({ ...s, [mid]: s[mid] || 3 }));
      return [...prev, mid];
    });
  };

  const addExtraProgram = mid => {
    if (!mid) return;
    if (!completedProgramIds.includes(mid)) {
      setCompletedProgramIds(prev => [...prev, mid]);
      setScores(s => ({ ...s, [mid]: 3 }));
    }
  };

  const toggleHomePlay = mid => {
    setHomePlayIds(prev =>
      prev.includes(mid) ? prev.filter(id => id !== mid) : [...prev, mid].slice(-3)
    );
  };

  const handlePhotoUpload = async e => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const encoded = [];
      for (const f of files.slice(0, 4)) {
        const dataUrl = await compressImage(f);
        encoded.push({
          id: 'ph-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          url: dataUrl,
          caption: `Dokumentasi ${student.name}`
        });
      }
      setPhotos(prev => [...prev, ...encoded].slice(0, 6));
    } catch (err) {
      console.error('Photo upload error:', err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = e => {
    e.preventDefault();
    const cleanedScores = {};
    completedProgramIds.forEach(id => {
      cleanedScores[id] = scores[id] || 3;
    });
    onSubmit({
      attendance,
      completedProgramIds: attendance === 'hadir' ? completedProgramIds : [],
      scores: attendance === 'hadir' ? cleanedScores : {},
      mood,
      coachNote: coachNote.trim() || `${student.name} mengikuti sesi "${session.title}" dengan baik hari ini.`,
      homePlayIds,
      photos
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#4A3428]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <form
        onSubmit={handleSubmit}
        className="kc-card w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FDF8EE] flex flex-col"
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b-2 border-[#E8DCC7] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: student.avatarColor }}
              className="w-11 h-11 rounded-2xl border-2 border-[#4A3428] text-white font-display font-black text-lg flex items-center justify-center shrink-0"
            >
              {student.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-display font-black text-lg text-[#4A3428] leading-tight">
                Evaluasi & Report: {student.name}
              </h3>
              <p className="text-xs text-[#7D6658] font-medium">
                {student.ageText} • {session.title} ({session.dayLabel})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FDF8EE] border-2 border-[#4A3428] flex items-center justify-center hover:bg-[#E85D4A] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* 1. Kehadiran */}
          <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447]">
              1. Status Kehadiran Sesi
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'hadir', label: '✅ Hadir', activeCls: 'bg-[#1D9A8E] text-white border-[#4A3428]' },
                { id: 'izin', label: '📝 Izin', activeCls: 'bg-[#F7C948] text-[#4A3428] border-[#4A3428]' },
                { id: 'absen', label: '❌ Tidak Hadir', activeCls: 'bg-[#E85D4A] text-white border-[#4A3428]' }
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAttendance(opt.id)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-extrabold border-2 transition cursor-pointer ${
                    attendance === opt.id ? opt.activeCls : 'bg-[#FDF8EE] text-[#7D6658] border-[#DFD2BC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Program Gerakan + Skala 4 Level */}
          {attendance === 'hadir' && (
            <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#6B5447]">
                  2. Program Gerakan yang Dikerjakan & Evaluasi (Skala 1–4)
                </label>
                <select
                  defaultValue=""
                  onChange={e => { addExtraProgram(e.target.value); e.target.value = ''; }}
                  className="px-2.5 py-1.5 rounded-lg border-2 border-[#DFD2BC] bg-[#FDF8EE] text-xs font-bold cursor-pointer"
                >
                  <option value="">+ Tambah Gerakan Lain...</option>
                  {extraCatalog.map(m => (
                    <option key={m.id} value={m.id}>{m.code} — {m.title} ({m.ageGroup} th)</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                {availableIds.map(mid => {
                  const mv = MOVEMENTS_BY_ID[mid];
                  if (!mv) return null;
                  const checked = completedProgramIds.includes(mid);
                  const currentScore = scores[mid] || 3;
                  return (
                    <div
                      key={mid}
                      className={`p-3 rounded-2xl border-2 transition ${
                        checked ? 'bg-[#FDF8EE] border-[#4A3428]' : 'bg-gray-50 border-[#E8DCC7] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleProgram(mid)}
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 cursor-pointer ${
                            checked ? 'bg-[#1D9A8E] border-[#4A3428] text-white' : 'bg-white border-[#C9BBA3]'
                          }`}
                        >
                          {checked && <Check className="w-4 h-4 stroke-[3]" />}
                        </button>
                        <img
                          src={mv.gif}
                          alt={mv.title}
                          className="w-12 h-12 rounded-xl border border-[#DFD2BC] bg-white object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-display font-extrabold text-sm text-[#4A3428] truncate">
                            {mv.code} • {mv.title}
                          </p>
                          <p className="text-[11px] text-[#7D6658]">{mv.domain}</p>
                        </div>
                      </div>

                      {checked && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3">
                          {SCORE_LEVELS.map(lv => {
                            const act = currentScore === lv.value;
                            return (
                              <button
                                key={lv.value}
                                type="button"
                                onClick={() => setScores(prev => ({ ...prev, [mid]: lv.value }))}
                                style={act ? { backgroundColor: lv.bg, borderColor: lv.color } : {}}
                                className={`px-2.5 py-2 rounded-xl border-2 text-left transition cursor-pointer ${
                                  act ? 'shadow-xs' : 'bg-white border-[#E5D9C4] hover:border-[#4A3428]'
                                }`}
                              >
                                <div className="flex items-center gap-1 text-xs font-extrabold text-[#4A3428]">
                                  <span>{lv.emoji}</span>
                                  <span>{lv.value}. {lv.short}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Mood / Antusiasme Anak */}
          <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447]">
              3. Mood & Antusiasme Anak Selama Sesi
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MOOD_OPTIONS.map(m => {
                const act = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    style={act ? { backgroundColor: m.bg, borderColor: '#4A3428', color: m.color } : {}}
                    className={`p-2.5 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      act ? '' : 'bg-[#FDF8EE] border-[#DFD2BC] text-[#6B5447]'
                    }`}
                  >
                    <span className="text-base">{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Catatan Coach */}
          <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447]">
              4. Catatan Evaluasi Coach (Tampil di Dashboard Orang Tua)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_NOTES.map((txt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCoachNote(prev => (prev ? `${prev} ${txt}` : txt))}
                  className="px-2.5 py-1 rounded-full bg-[#FDF8EE] border border-[#DFD2BC] hover:border-[#1D9A8E] text-[11px] font-bold text-[#6B5447] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#1D9A8E]" /> {txt.slice(0, 40)}...
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={coachNote}
              onChange={e => setCoachNote(e.target.value)}
              placeholder={`Tulis evaluasi personal untuk Ayah/Bunda ${student.name}...`}
              className="w-full p-3 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-medium focus:outline-none focus:border-[#1D9A8E]"
            />
          </div>

          {/* 5. Upload Foto Dokumentasi Sesi */}
          <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#6B5447] flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-[#F47B38]" /> 5. Foto Dokumentasi Sesi ({photos.length} foto)
              </label>
              <label className="px-3.5 py-2 rounded-xl bg-[#FFF0E4] border-2 border-[#F47B38] text-[#B84D12] text-xs font-extrabold cursor-pointer hover:bg-[#FFE3CC] inline-flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                {uploading ? 'Memproses...' : '+ Upload Foto Anak'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map(ph => (
                  <div key={ph.id} className="relative rounded-xl overflow-hidden border-2 border-[#4A3428] bg-[#FDF8EE] group">
                    <img src={ph.url} alt={ph.caption} className="w-full h-28 object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos(prev => prev.filter(x => x.id !== ph.id))}
                      className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-[#E85D4A] text-white flex items-center justify-center border border-[#4A3428] cursor-pointer"
                      title="Hapus Foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#8C7566] italic">
                Belum ada foto diunggah. Foto yang diunggah akan langsung tampil di galeri sesi Dashboard Orang Tua {student.name}.
              </p>
            )}
          </div>

          {/* 6. Rekomendasi GIF Latihan Rumah */}
          <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447] flex items-center gap-1.5">
              <Home className="w-4 h-4 text-[#1D9A8E]" /> 6. Rekomendasi GIF Latihan di Rumah (pilih 1–3 gerakan)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableIds.map(mid => {
                const mv = MOVEMENTS_BY_ID[mid];
                if (!mv) return null;
                const active = homePlayIds.includes(mid);
                return (
                  <button
                    key={mid}
                    type="button"
                    onClick={() => toggleHomePlay(mid)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border-2 flex items-center gap-1.5 cursor-pointer transition ${
                      active ? 'bg-[#1D9A8E] text-white border-[#4A3428]' : 'bg-[#FDF8EE] text-[#6B5447] border-[#DFD2BC]'
                    }`}
                  >
                    {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {mv.code} {mv.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Submit Footer */}
        <div className="sticky bottom-0 bg-white border-t-2 border-[#E8DCC7] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#7D6658]">
            Klik submit untuk memperbarui <strong>Dashboard Orang Tua ({student.parentName})</strong> secara langsung.
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#FDF8EE] border-2 border-[#DFD2BC] font-bold text-sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="kc-btn-orange px-5 py-2.5 rounded-xl font-display font-black text-sm flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" /> Submit & Kirim Report
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
