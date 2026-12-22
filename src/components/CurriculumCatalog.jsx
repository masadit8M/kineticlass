import React, { useEffect, useState } from 'react';
import { AGE_GROUPS, BABY_SUBGROUPS, DOMAIN_LABELS, MOVEMENTS } from '../data/movements';
import { Clock, Play, Pause, RotateCcw, Search, ShieldAlert, Sparkles, X, CheckCircle2, Home } from 'lucide-react';

export default function CurriculumCatalog({ highlightIds = [], onSelectMovement = null, compact = false }) {
  const [ageFilter, setAgeFilter] = useState('all');
  const [babySubFilter, setBabySubFilter] = useState('all'); // 'all' | '0-12' | '12-24'
  const [domainFilter, setDomainFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [activeMovement, setActiveMovement] = useState(null);

  // Teaching Countdown Timer inside modal
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (activeMovement) {
      setSecondsLeft(activeMovement.durationSec || 60);
      setTimerRunning(false);
    }
  }, [activeMovement]);

  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const filtered = MOVEMENTS.filter(m => {
    if (ageFilter !== 'all' && m.ageGroup !== ageFilter) return false;
    if (ageFilter === '0-2' && babySubFilter !== 'all' && m.subGroup !== babySubFilter) return false;
    if (domainFilter !== 'all' && m.domainKey !== domainFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.domain.toLowerCase().includes(q) ||
        m.equipment.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const ageMeta = id => AGE_GROUPS.find(g => g.id === id) || AGE_GROUPS[0];
  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="kc-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => { setAgeFilter('all'); setBabySubFilter('all'); }}
              className={`px-3.5 py-2 rounded-full text-sm font-bold border-2 transition cursor-pointer ${
                ageFilter === 'all'
                  ? 'bg-[#4A3428] text-white border-[#4A3428]'
                  : 'bg-[#FDF8EE] text-[#4A3428] border-[#DFD2BC] hover:border-[#4A3428]'
              }`}
            >
              Semua ({MOVEMENTS.length})
            </button>
            {AGE_GROUPS.map(g => {
              const count = MOVEMENTS.filter(m => m.ageGroup === g.id).length;
              const active = ageFilter === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => { setAgeFilter(g.id); if (g.id !== '0-2') setBabySubFilter('all'); }}
                  style={active ? { backgroundColor: g.color, borderColor: '#4A3428', color: '#FFFFFF' } : {}}
                  className={`px-3.5 py-2 rounded-full text-sm font-bold border-2 transition cursor-pointer ${
                    active ? '' : 'bg-[#FDF8EE] text-[#4A3428] border-[#DFD2BC] hover:border-[#4A3428]'
                  }`}
                >
                  {g.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 min-w-[210px] max-w-xs">
            <Search className="w-4 h-4 text-[#8C7566] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Cari gerakan, kode, alat..."
              className="w-full pl-9 pr-3 py-2 rounded-full border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-medium focus:outline-none focus:border-[#1D9A8E]"
            />
          </div>
        </div>

        {/* Sub-Filter khusus 0-2 Tahun (0-12 Bulan vs 12-24 Bulan) */}
        {ageFilter === '0-2' && (
          <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-[#E2F7F4] border-2 border-[#1D9A8E]/40">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#136B63]">
              Sub-Tahap Bayi:
            </span>
            <button
              type="button"
              onClick={() => setBabySubFilter('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 transition cursor-pointer ${
                babySubFilter === 'all'
                  ? 'bg-[#1D9A8E] text-white border-[#4A3428]'
                  : 'bg-white text-[#136B63] border-[#99E2D8]'
              }`}
            >
              Semua 0–2 Th ({MOVEMENTS.filter(m => m.ageGroup === '0-2').length})
            </button>
            {BABY_SUBGROUPS.map(sg => {
              const cnt = MOVEMENTS.filter(m => m.ageGroup === '0-2' && m.subGroup === sg.id).length;
              const active = babySubFilter === sg.id;
              return (
                <button
                  key={sg.id}
                  type="button"
                  onClick={() => setBabySubFilter(sg.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold border-2 transition cursor-pointer ${
                    active
                      ? 'bg-[#4A3428] text-white border-[#4A3428]'
                      : 'bg-white text-[#4A3428] border-[#99E2D8] hover:border-[#4A3428]'
                  }`}
                >
                  {sg.emoji} {sg.label} ({cnt})
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#8C7566]">Domain:</span>
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
              domainFilter === 'all' ? 'bg-[#1D9A8E] text-white' : 'bg-[#F3EBD9] text-[#6B5447]'
            }`}
          >
            Semua Domain
          </button>
          {Object.entries(DOMAIN_LABELS).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setDomainFilter(k)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                domainFilter === k ? 'bg-[#1D9A8E] text-white' : 'bg-[#F3EBD9] text-[#6B5447]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Movement Cards Grid */}
      <div className={`grid gap-4 ${compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}>
        {filtered.map(m => {
          const meta = ageMeta(m.ageGroup);
          const isSelected = highlightIds.includes(m.id);
          return (
            <div
              key={m.id}
              className={`kc-card overflow-hidden flex flex-col transition hover:-translate-y-0.5 ${
                isSelected ? 'ring-4 ring-[#1D9A8E]/40' : ''
              }`}
            >
              <div
                onClick={() => setActiveMovement(m)}
                className="relative bg-[#FDF8EE] aspect-square cursor-pointer group overflow-hidden border-b-2 border-[#EFE5D2]"
              >
                <img
                  src={m.gif}
                  alt={m.title}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-[1.02] transition duration-200"
                />
                <span
                  style={{ backgroundColor: meta.color }}
                  className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white border-2 border-[#4A3428]"
                >
                  {m.code}
                </span>
                {isSelected && (
                  <span className="absolute top-2.5 right-2.5 bg-[#1D9A8E] text-white px-2 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 border-2 border-[#4A3428]">
                    <CheckCircle2 className="w-3 h-3" /> Dipilih
                  </span>
                )}
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: meta.softBg, color: meta.textDark }}
                        className="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                      >
                        {meta.label}
                      </span>
                      {m.subGroup && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0369A1]">
                          {m.subGroup === '0-12' ? '👶 0–12 bln' : '👣 12–24 bln'}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-[#8C7566] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {m.durationSec} dtk
                    </span>
                  </div>
                  <h4 className="font-display font-extrabold text-[15px] leading-snug text-[#4A3428]">
                    {m.title}
                  </h4>
                  <p className="text-xs text-[#7D6658] mt-0.5">{m.domain}</p>
                  <p className="text-[11px] text-[#9A8273] mt-1">Alat: {m.equipment}</p>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveMovement(m)}
                    className="flex-1 py-2 px-3 rounded-xl text-xs font-extrabold bg-[#FDF8EE] border-2 border-[#4A3428] hover:bg-[#F5EBD6] transition cursor-pointer"
                  >
                    Mode Mengajar
                  </button>
                  {onSelectMovement && (
                    <button
                      type="button"
                      onClick={() => onSelectMovement(m.id)}
                      className={`py-2 px-3 rounded-xl text-xs font-extrabold border-2 border-[#4A3428] transition cursor-pointer ${
                        isSelected ? 'bg-[#1D9A8E] text-white' : 'bg-[#F47B38] text-white'
                      }`}
                    >
                      {isSelected ? 'Terpilih' : '+ Sesi'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="kc-card p-10 text-center text-[#7D6658]">
          Tidak ada gerakan yang cocok dengan pencarian <strong>"{query}"</strong>.
        </div>
      )}

      {/* Fullscreen Teaching Guide Modal */}
      {activeMovement && (
        <div className="fixed inset-0 z-50 bg-[#4A3428]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="kc-card w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#FDF8EE]">
            <div className="sticky top-0 z-10 bg-white border-b-2 border-[#E8DCC7] px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: ageMeta(activeMovement.ageGroup).color }}
                  className="px-3 py-1 rounded-full text-xs font-extrabold text-white border-2 border-[#4A3428]"
                >
                  {activeMovement.code} • {ageMeta(activeMovement.ageGroup).label}
                </span>
                <h3 className="font-display font-black text-lg sm:text-xl text-[#4A3428]">
                  {activeMovement.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMovement(null)}
                className="w-9 h-9 rounded-full bg-[#FDF8EE] border-2 border-[#4A3428] flex items-center justify-center hover:bg-[#F47B38] hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Big Animated GIF + Gym Timer */}
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden border-2.5 border-[#4A3428] bg-white shadow-sm">
                  <img src={activeMovement.gif} alt={activeMovement.title} className="w-full h-auto block" />
                </div>

                {/* Live Teaching Timer */}
                <div className="bg-white rounded-2xl border-2 border-[#4A3428] p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C7566]">
                      Timer Praktik di Kelas
                    </p>
                    <p className={`font-display text-3xl font-black ${secondsLeft === 0 ? 'text-[#E85D4A]' : 'text-[#4A3428]'}`}>
                      {formatTime(secondsLeft)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTimerRunning(r => !r)}
                      className="kc-btn-primary px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                    >
                      {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {timerRunning ? 'Jeda' : 'Mulai'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setSecondsLeft(activeMovement.durationSec || 60);
                      }}
                      className="px-3 py-2.5 rounded-xl bg-[#FDF8EE] border-2 border-[#4A3428] hover:bg-[#EFE5D2] cursor-pointer"
                      title="Reset Timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Pedagogical Guide */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D9A8E]">
                    <Sparkles className="w-4 h-4" /> Fokus Perkembangan & Alat
                  </div>
                  <p className="text-sm font-bold text-[#4A3428]">{activeMovement.domain}</p>
                  <p className="text-xs text-[#7D6658]">
                    <strong>Alat Dibutuhkan:</strong> {activeMovement.equipment} • <strong>Sub-Usia:</strong> {activeMovement.subAge}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border-2 border-[#E8DCC7] p-4 space-y-2.5">
                  <h4 className="font-display font-extrabold text-sm text-[#4A3428]">
                    3 Langkah Aba-Aba Coach:
                  </h4>
                  <ol className="space-y-2">
                    {activeMovement.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A3428]">
                        <span className="w-6 h-6 rounded-full bg-[#F47B38] text-white font-extrabold text-xs flex items-center justify-center shrink-0 border border-[#4A3428]">
                          {idx + 1}
                        </span>
                        <span className="pt-0.5 font-medium">{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-[#FEF2F2] rounded-2xl border-2 border-[#E85D4A] p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#B91C1C]">
                    <ShieldAlert className="w-4 h-4" /> Poin Keamanan Wajib
                  </div>
                  <p className="text-sm text-[#7F1D1D] font-medium leading-relaxed">
                    {activeMovement.safetyCue}
                  </p>
                </div>

                <div className="bg-[#E2F7F4] rounded-2xl border-2 border-[#1D9A8E] p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#136B63]">
                    <Home className="w-4 h-4" /> Tips Latihan di Rumah (Orang Tua)
                  </div>
                  <p className="text-sm text-[#134E4A] font-medium leading-relaxed">
                    {activeMovement.homeTip}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
