import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AGE_GROUPS, MOVEMENTS, MOVEMENTS_BY_ID } from '../data/movements';
import CurriculumCatalog from './CurriculumCatalog';
import {
  Calendar, Clock, Copy, KeyRound, Plus, RefreshCw,
  Trash2, UserPlus, Users, BookOpen, CheckCircle2, MapPin, ShieldCheck
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    currentUser, users, students, sessions, showToast, refreshData,
    addCoachAccount, addStudentWithParent, updateUserPassword, deleteAccount,
    createSession, addParticipantToSession
  } = useApp();

  const [tab, setTab] = useState('accounts'); // Default ke Kelola Akun agar mudah buat Pengajar & Ortu dulu!
  const [lastCreatedCred, setLastCreatedCred] = useState(null);

  // Create Session Form State
  const [sesForm, setSesForm] = useState({
    title: '',
    date: '2026-12-20',
    startTime: '09:30',
    durationMinutes: 45,
    location: 'Studio Utama (Gym Arena)',
    ageGroup: '2-4',
    coachId: users.find(u => u.role === 'coach')?.id || '',
    movementIds: ['kc-09', 'kc-10', 'kc-11'],
    studentIds: students.filter(s => s.ageGroup === '2-4').map(s => s.id)
  });

  // Add Coach Form State
  const [coachForm, setCoachForm] = useState({ fullName: '', username: '', password: '', specialty: '' });
  const [coachErr, setCoachErr] = useState('');

  // Add Student + Parent Account Form State
  const [parentForm, setParentForm] = useState({
    studentName: '', ageText: '3 Tahun', ageGroup: '2-4',
    parentName: '', parentPhone: '0812-', username: '', password: ''
  });
  const [parentErr, setParentErr] = useState('');

  const coaches = users.filter(u => u.role === 'coach');
  const parents = users.filter(u => u.role === 'parent');
  const totalPublished = sessions.reduce(
    (sum, s) => sum + s.participants.filter(p => p.reportPublished).length,
    0
  );

  const handleAgeGroupChange = ag => {
    const agMovs = MOVEMENTS.filter(m => m.ageGroup === ag).slice(0, 4).map(m => m.id);
    const agStus = students.filter(s => s.ageGroup === ag).map(s => s.id);
    const agMeta = AGE_GROUPS.find(g => g.id === ag);
    setSesForm(prev => ({
      ...prev,
      ageGroup: ag,
      durationMinutes: agMeta?.defaultDuration || 45,
      movementIds: agMovs,
      studentIds: agStus
    }));
  };

  const toggleFormMovement = id => {
    setSesForm(prev => ({
      ...prev,
      movementIds: prev.movementIds.includes(id)
        ? prev.movementIds.filter(x => x !== id)
        : [...prev.movementIds, id]
    }));
  };

  const toggleFormStudent = id => {
    setSesForm(prev => ({
      ...prev,
      studentIds: prev.studentIds.includes(id)
        ? prev.studentIds.filter(x => x !== id)
        : [...prev.studentIds, id]
    }));
  };

  const handleCreateSession = async e => {
    e.preventDefault();
    const resolvedCoachId = sesForm.coachId || coaches[0]?.id || '';
    if (!sesForm.title.trim() || sesForm.movementIds.length === 0 || !resolvedCoachId) return;
    const res = await createSession({ ...sesForm, coachId: resolvedCoachId });
    if (res?.ok) setSesForm(prev => ({ ...prev, title: '', coachId: resolvedCoachId }));
  };

  const handleAddCoach = async e => {
    e.preventDefault();
    setCoachErr('');
    const snapshot = { role: 'Pengajar', name: coachForm.fullName, username: coachForm.username.trim().toLowerCase(), password: coachForm.password };
    const res = await addCoachAccount(coachForm);
    if (!res.ok) setCoachErr(res.error);
    else {
      setLastCreatedCred(snapshot);
      setCoachForm({ fullName: '', username: '', password: '', specialty: '' });
    }
  };

  const handleAddParent = async e => {
    e.preventDefault();
    setParentErr('');
    const snapshot = { role: `Orang Tua (${parentForm.studentName})`, name: parentForm.parentName, username: parentForm.username.trim().toLowerCase(), password: parentForm.password };
    const res = await addStudentWithParent(parentForm);
    if (!res.ok) setParentErr(res.error);
    else {
      setLastCreatedCred(snapshot);
      setParentForm({
        studentName: '', ageText: '3 Tahun', ageGroup: '2-4',
        parentName: '', parentPhone: '0812-', username: '', password: ''
      });
    }
  };

  const handleEditPass = async user => {
    const np = window.prompt(`Masukkan password baru untuk ${user.username}:`);
    if (np && np.trim()) await updateUserPassword(user.id, np.trim());
  };

  const copyCreds = cred => {
    const txt = `Akses Login KinetiClass (${cred.role})\nURL: ${window.location.origin}\nUsername: ${cred.username}\nPassword: ${cred.password}`;
    navigator.clipboard?.writeText(txt);
    showToast('Info login berhasil disalin!');
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Kurikulum GIF', value: MOVEMENTS.length, sub: '0–2, 2–4 & 4–6 Th', color: '#1D9A8E' },
          { label: 'Jadwal Sesi', value: sessions.length, sub: 'Aktif & Riwayat', color: '#F47B38' },
          { label: 'Peserta & Akun Ortu', value: students.length, sub: `${coaches.length} Pengajar Aktif`, color: '#8B68C9' },
          { label: 'Report Terkirim', value: totalPublished, sub: 'Live di Dashboard Ortu', color: '#E85D4A' }
        ].map(k => (
          <div key={k.label} className="kc-card p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#8C7566]">{k.label}</p>
            <p style={{ color: k.color }} className="font-display font-black text-3xl mt-1">{k.value}</p>
            <p className="text-xs text-[#7D6658] font-medium mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'sessions', label: 'Manajemen Sesi & Peserta', icon: Calendar },
            { id: 'accounts', label: 'Kelola Akun (Coach & Ortu)', icon: Users },
            { id: 'curriculum', label: `Pustaka ${MOVEMENTS.length} GIF Kurikulum`, icon: BookOpen }
          ].map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl font-display font-extrabold text-sm border-2 border-[#4A3428] flex items-center gap-2 transition cursor-pointer ${
                  active ? 'bg-[#4A3428] text-white shadow-[0_3px_0_#1D9A8E]' : 'bg-white text-[#4A3428] hover:bg-[#FDF8EE]'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleEditPass(currentUser)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border-2 border-[#DFD2BC] text-[#4A3428] hover:border-[#4A3428] flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#F47B38]" /> Ganti Password Admin
          </button>
          <button
            type="button"
            onClick={refreshData}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#E2F7F4] border-2 border-[#1D9A8E] text-[#136B63] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Sinkron Cloud
          </button>
        </div>
      </div>

      {/* TAB 1: MANAJEMEN SESI & PESERTA */}
      {tab === 'sessions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Buat Sesi Baru */}
          <form onSubmit={handleCreateSession} className="lg:col-span-5 kc-card p-5 space-y-4">
            <h3 className="font-display font-black text-lg flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#F47B38]" /> Buat Jadwal Sesi Baru
            </h3>

            <div>
              <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Judul Sesi</label>
              <input
                type="text"
                required
                value={sesForm.title}
                onChange={e => setSesForm({ ...sesForm, title: e.target.value })}
                placeholder="Mis: Active Explorers — Sirkuit Lompat & Bola"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold focus:outline-none focus:border-[#1D9A8E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Hari / Tanggal</label>
                <input
                  type="date"
                  required
                  value={sesForm.date}
                  onChange={e => setSesForm({ ...sesForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Jam & Durasi (menit)</label>
                <div className="flex gap-1.5">
                  <input
                    type="time"
                    value={sesForm.startTime}
                    onChange={e => setSesForm({ ...sesForm, startTime: e.target.value })}
                    className="w-1/2 px-2 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-xs font-bold"
                  />
                  <select
                    value={sesForm.durationMinutes}
                    onChange={e => setSesForm({ ...sesForm, durationMinutes: Number(e.target.value) })}
                    className="w-1/2 px-2 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-xs font-bold"
                  >
                    {[35, 40, 45, 50, 60].map(m => <option key={m} value={m}>{m} mnt</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Jenjang Usia</label>
                <select
                  value={sesForm.ageGroup}
                  onChange={e => handleAgeGroupChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-bold"
                >
                  {AGE_GROUPS.map(g => <option key={g.id} value={g.id}>{g.label} ({g.className})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Pengajar / Coach</label>
                <select
                  value={sesForm.coachId || coaches[0]?.id || ''}
                  onChange={e => setSesForm({ ...sesForm, coachId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-bold"
                >
                  {coaches.length === 0 ? (
                    <option value="">-- Buat akun Pengajar dulu --</option>
                  ) : (
                    coaches.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#6B5447] mb-1">Lokasi / Studio</label>
              <input
                type="text"
                value={sesForm.location}
                onChange={e => setSesForm({ ...sesForm, location: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
              />
            </div>

            {/* Pilih Gerakan Kurikulum */}
            <div>
              <label className="block text-xs font-extrabold text-[#6B5447] mb-1.5">
                Program Gerakan Sesi ({sesForm.movementIds.length} dipilih)
              </label>
              <div className="max-h-40 overflow-y-auto space-y-1.5 p-2.5 rounded-xl bg-[#FDF8EE] border-2 border-[#E8DCC7]">
                {MOVEMENTS.filter(m => m.ageGroup === sesForm.ageGroup).map(m => {
                  const checked = sesForm.movementIds.includes(m.id);
                  return (
                    <label key={m.id} className="flex items-center gap-2 text-xs font-bold cursor-pointer p-1 rounded-lg hover:bg-white">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFormMovement(m.id)}
                        className="accent-[#1D9A8E] w-4 h-4"
                      />
                      <span className="text-[#1D9A8E]">{m.code}</span>
                      {m.subGroup && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] text-[10px]">
                          {m.subGroup} bln
                        </span>
                      )}
                      <span className="truncate">{m.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Pilih Peserta Sesi */}
            <div>
              <label className="block text-xs font-extrabold text-[#6B5447] mb-1.5">
                Daftar Peserta Sesi ({sesForm.studentIds.length} anak)
              </label>
              <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-[#FDF8EE] border-2 border-[#E8DCC7]">
                {students.length === 0 ? (
                  <p className="text-xs text-[#8C7566] italic">
                    Belum ada peserta terdaftar. Buat dulu di tab <strong>Kelola Akun (Coach &amp; Ortu)</strong>.
                  </p>
                ) : (
                  students.map(s => {
                    const active = sesForm.studentIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleFormStudent(s.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold border-2 transition cursor-pointer ${
                          active ? 'bg-[#1D9A8E] text-white border-[#4A3428]' : 'bg-white text-[#6B5447] border-[#DFD2BC]'
                        }`}
                      >
                        {s.name} ({s.ageGroup} th)
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {coaches.length === 0 && (
              <p className="text-xs font-bold text-[#B84D12] bg-[#FFF0E4] p-2.5 rounded-xl border border-[#F47B38]">
                Buat minimal 1 akun Pengajar di tab <strong>Kelola Akun</strong> terlebih dahulu sebelum menjadwalkan sesi.
              </p>
            )}

            <button
              type="submit"
              disabled={coaches.length === 0}
              className="w-full kc-btn-orange py-3 rounded-xl font-display font-black text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Simpan &amp; Jadwalkan Sesi
            </button>
          </form>

          {/* Daftar Sesi Terjadwal */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display font-black text-lg">Daftar Sesi Terjadwal ({sessions.length})</h3>
            {sessions.length === 0 && (
              <div className="kc-card p-8 text-center space-y-2 text-[#7D6658]">
                <Calendar className="w-8 h-8 text-[#F47B38] mx-auto" />
                <p className="font-display font-black text-base text-[#4A3428]">Belum Ada Jadwal Sesi</p>
                <p className="text-xs">Setelah membuat akun Pengajar &amp; Peserta di tab <strong>Kelola Akun</strong>, gunakan form di samping untuk menjadwalkan sesi pertama.</p>
              </div>
            )}
            {sessions.map(ses => {
              const ag = AGE_GROUPS.find(g => g.id === ses.ageGroup) || AGE_GROUPS[0];
              const coach = users.find(u => u.id === ses.coachId);
              const pubCount = ses.participants.filter(p => p.reportPublished).length;
              const unEnrolled = students.filter(s => !ses.participants.some(p => p.studentId === s.id));
              return (
                <div key={ses.id} className="kc-card p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span style={{ backgroundColor: ag.color }} className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold text-white border border-[#4A3428]">
                          {ag.label}
                        </span>
                        <span className="text-xs font-bold text-[#7D6658] flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {ses.dayLabel}
                        </span>
                        <span className="text-xs font-bold text-[#7D6658] flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {ses.startTime} • {ses.durationMinutes} menit
                        </span>
                      </div>
                      <h4 className="font-display font-black text-base text-[#4A3428]">{ses.title}</h4>
                      <p className="text-xs text-[#7D6658] flex items-center gap-2 mt-0.5">
                        <span>Pengajar: <strong>{coach?.fullName || '-'}</strong></span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {ses.location}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E2F7F4] text-[#136B63] text-xs font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {pubCount}/{ses.participants.length} Report Terkirim
                      </span>
                    </div>
                  </div>

                  {/* Gerakan & Peserta Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {ses.movementIds.map(mid => {
                      const mv = MOVEMENTS_BY_ID[mid];
                      return mv ? (
                        <span key={mid} className="px-2 py-0.5 rounded-lg bg-[#FDF8EE] border border-[#DFD2BC] text-[11px] font-bold">
                          {mv.code} {mv.title}
                        </span>
                      ) : null;
                    })}
                  </div>

                  <div className="pt-2 border-t border-[#EFE5D2] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {ses.participants.map(p => {
                        const st = students.find(s => s.id === p.studentId);
                        if (!st) return null;
                        return (
                          <span
                            key={p.studentId}
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                              p.reportPublished
                                ? 'bg-[#DCFCE7] border-[#16A34A] text-[#166534]'
                                : 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]'
                            }`}
                          >
                            {st.name} {p.reportPublished ? '✓' : '•'}
                          </span>
                        );
                      })}
                    </div>

                    {unEnrolled.length > 0 && (
                      <select
                        defaultValue=""
                        onChange={e => {
                          if (e.target.value) {
                            addParticipantToSession(ses.id, e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg border-2 border-[#DFD2BC] bg-[#FDF8EE] text-xs font-bold cursor-pointer"
                      >
                        <option value="">+ Tambah Peserta...</option>
                        {unEnrolled.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.ageGroup} th)</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: KELOLA AKUN (BUAT USERNAME & PASSWORD PENGAJAR & ORANG TUA) */}
      {tab === 'accounts' && (
        <div className="space-y-4">
          {lastCreatedCred && (
            <div className="kc-card p-4 bg-[#F0FDF9] border-[#1D9A8E] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-[#1D9A8E] shrink-0" />
                <div className="text-xs sm:text-sm">
                  <p className="font-extrabold text-[#136B63]">
                    Akun {lastCreatedCred.role} berhasil disimpan terenkripsi di server!
                  </p>
                  <p className="font-mono text-[#4A3428] mt-0.5">
                    Username: <strong>{lastCreatedCred.username}</strong> • Password: <strong>{lastCreatedCred.password}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyCreds(lastCreatedCred)}
                className="kc-btn-primary px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Salin Info Login
              </button>
            </div>
          )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Kolom Kiri: Akun Pengajar */}
          <div className="space-y-4">
            <form onSubmit={handleAddCoach} className="kc-card p-5 space-y-3">
              <h3 className="font-display font-black text-lg flex items-center gap-2 text-[#1D9A8E]">
                <UserPlus className="w-5 h-5" /> Buat Akun Pengajar (Coach)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text" required placeholder="Nama Lengkap Coach"
                  value={coachForm.fullName}
                  onChange={e => setCoachForm({ ...coachForm, fullName: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" placeholder="Spesialisasi (mis: 0–4 Th)"
                  value={coachForm.specialty}
                  onChange={e => setCoachForm({ ...coachForm, specialty: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" required placeholder="Username login (mis: coach.dani)"
                  value={coachForm.username}
                  onChange={e => setCoachForm({ ...coachForm, username: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" required placeholder="Password login"
                  value={coachForm.password}
                  onChange={e => setCoachForm({ ...coachForm, password: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
              </div>
              {coachErr && <p className="text-xs font-bold text-[#B91C1C]">{coachErr}</p>}
              <button type="submit" className="kc-btn-primary px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer">
                + Buat Akun Pengajar
              </button>
            </form>

            <div className="kc-card p-5 space-y-3">
              <h4 className="font-display font-black text-base">Daftar Akun Pengajar ({coaches.length})</h4>
              <div className="space-y-2.5">
                {coaches.map(c => (
                  <div key={c.id} className="p-3 rounded-xl bg-[#FDF8EE] border-2 border-[#E8DCC7] flex items-center justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-sm">{c.fullName}</p>
                      <p className="text-xs text-[#7D6658]">{c.specialty}</p>
                      <p className="text-xs font-mono mt-1 text-[#136B63]">
                        user: <strong>{c.username}</strong> • pass: <span className="opacity-70">terenkripsi</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditPass(c)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DFD2BC] hover:border-[#4A3428] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        title="Reset Password"
                      >
                        <KeyRound className="w-3.5 h-3.5" /> Reset Pass
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAccount(c.id)}
                        className="p-2 rounded-lg bg-white border border-[#DFD2BC] text-[#E85D4A] hover:border-[#E85D4A] cursor-pointer"
                        title="Hapus Akun"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Peserta + Akun Orang Tua */}
          <div className="space-y-4">
            <form onSubmit={handleAddParent} className="kc-card p-5 space-y-3">
              <h3 className="font-display font-black text-lg flex items-center gap-2 text-[#F47B38]">
                <UserPlus className="w-5 h-5" /> Daftar Peserta & Buat Akun Orang Tua
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text" required placeholder="Nama Anak Peserta"
                  value={parentForm.studentName}
                  onChange={e => setParentForm({ ...parentForm, studentName: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <div className="flex gap-2">
                  <input
                    type="text" required placeholder="Usia (mis: 3 Th)"
                    value={parentForm.ageText}
                    onChange={e => setParentForm({ ...parentForm, ageText: e.target.value })}
                    className="w-1/2 px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                  />
                  <select
                    value={parentForm.ageGroup}
                    onChange={e => setParentForm({ ...parentForm, ageGroup: e.target.value })}
                    className="w-1/2 px-2 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-xs font-bold"
                  >
                    {AGE_GROUPS.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
                  </select>
                </div>
                <input
                  type="text" required placeholder="Nama Orang Tua (mis: Bunda Dini)"
                  value={parentForm.parentName}
                  onChange={e => setParentForm({ ...parentForm, parentName: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" placeholder="No. WhatsApp Orang Tua"
                  value={parentForm.parentPhone}
                  onChange={e => setParentForm({ ...parentForm, parentPhone: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" required placeholder="Username Orang Tua (mis: ortu.leo)"
                  value={parentForm.username}
                  onChange={e => setParentForm({ ...parentForm, username: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
                <input
                  type="text" required placeholder="Password Orang Tua"
                  value={parentForm.password}
                  onChange={e => setParentForm({ ...parentForm, password: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-[#DFD2BC] bg-[#FDF8EE] text-sm font-semibold"
                />
              </div>
              {parentErr && <p className="text-xs font-bold text-[#B91C1C]">{parentErr}</p>}
              <button type="submit" className="kc-btn-orange px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer">
                + Daftarkan Anak & Akun Orang Tua
              </button>
            </form>

            <div className="kc-card p-5 space-y-3">
              <h4 className="font-display font-black text-base">Daftar Peserta & Akun Orang Tua ({parents.length})</h4>
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {parents.map(p => {
                  const st = students.find(s => s.id === p.studentId);
                  return (
                    <div key={p.id} className="p-3 rounded-xl bg-[#FDF8EE] border-2 border-[#E8DCC7] flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm">{st?.name || '-'}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#DFD2BC] text-[10px] font-extrabold">
                            {st?.ageText} ({st?.ageGroup} th)
                          </span>
                        </div>
                        <p className="text-xs text-[#7D6658]">{p.fullName} • {p.phone}</p>
                        <p className="text-xs font-mono mt-1 text-[#B84D12]">
                          user: <strong>{p.username}</strong> • pass: <span className="opacity-70">terenkripsi</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditPass(p)}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#DFD2BC] hover:border-[#4A3428] text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          title="Reset Password"
                        >
                          <KeyRound className="w-3.5 h-3.5" /> Reset Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAccount(p.id)}
                          className="p-2 rounded-lg bg-white border border-[#DFD2BC] text-[#E85D4A] hover:border-[#E85D4A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* TAB 3: PUSTAKA 28 KURIKULUM GIF */}
      {tab === 'curriculum' && <CurriculumCatalog />}
    </div>
  );
}
