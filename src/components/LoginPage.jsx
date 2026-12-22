import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KeyRound, Lock, ShieldCheck, Sparkles, User } from 'lucide-react';

export default function LoginPage() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await login(username, password);
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="min-h-screen bg-[#FDF8EE] flex flex-col justify-center py-8 px-4">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Brand Showcase */}
        <div className="lg:col-span-6 kc-card p-6 sm:p-8 bg-gradient-to-br from-[#FFF9EC] via-[#FFFFFF] to-[#E9F9F6] flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1D9A8E] text-white text-xs font-extrabold border-2 border-[#4A3428]">
              <Sparkles className="w-3.5 h-3.5" /> KURIKULUM 32 GERAKAN KINETIK
            </div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-[#4A3428] mt-4 leading-tight">
              KinetiClass <span className="text-[#F47B38]">Cloud App</span>
            </h1>
            <p className="text-sm sm:text-base text-[#745D4F] mt-2 leading-relaxed">
              Platform terpadu kurikulum gerak motorik anak usia <strong>0–2</strong>, <strong>2–4</strong>, dan <strong>4–6 tahun</strong> untuk Pengajar, Admin, dan Dashboard Report Orang Tua.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { src: '/gifs/kc-04.gif', tag: '0–2 Th' },
              { src: '/gifs/kc-09.gif', tag: '2–4 Th' },
              { src: '/gifs/kc-20.gif', tag: '4–6 Th' }
            ].map(item => (
              <div key={item.tag} className="rounded-2xl overflow-hidden border-2 border-[#4A3428] bg-white shadow-xs">
                <img src={item.src} alt={item.tag} className="w-full aspect-square object-cover" />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-white/90 rounded-xl border-2 border-[#E8DCC7] p-2.5">
              <p className="font-display font-black text-xl text-[#1D9A8E]">32</p>
              <p className="text-[11px] font-bold text-[#7D6658]">GIF Kurikulum</p>
            </div>
            <div className="bg-white/90 rounded-xl border-2 border-[#E8DCC7] p-2.5">
              <p className="font-display font-black text-xl text-[#F47B38]">3 Peran</p>
              <p className="text-[11px] font-bold text-[#7D6658]">Admin • Coach • Ortu</p>
            </div>
            <div className="bg-white/90 rounded-xl border-2 border-[#E8DCC7] p-2.5">
              <p className="font-display font-black text-xl text-[#E85D4A]">Cloud VPS</p>
              <p className="text-[11px] font-bold text-[#7D6658]">Report & Foto Aman</p>
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-6 kc-card p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#F47B38] text-white border-2 border-[#4A3428] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-black text-2xl text-[#4A3428]">Masuk ke KinetiClass</h2>
                <p className="text-xs text-[#7D6658]">Login untuk Admin, Pengajar, atau Orang Tua</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447] mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C7566] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Masukkan username dari Admin..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#4A3428] bg-[#FDF8EE] font-semibold text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D9A8E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-[#6B5447] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#8C7566] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Masukkan password..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#4A3428] bg-[#FDF8EE] font-semibold text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1D9A8E]"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border-2 border-[#E85D4A] text-xs font-bold text-[#B91C1C]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full kc-btn-primary py-3.5 rounded-xl font-display font-black text-base cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Memeriksa Akun...' : 'Masuk Sekarang'}
              </button>
            </form>
          </div>

          <div className="bg-[#FDF8EE] rounded-2xl border-2 border-dashed border-[#CBBBA3] p-4 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B5447] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1D9A8E]" /> Info Akses Cloud KinetiClass
            </p>
            <p className="text-xs text-[#745D4F] leading-relaxed">
              • <strong>Orang Tua &amp; Pengajar:</strong> gunakan username &amp; password yang dibuat oleh Admin KinetiClass.<br />
              • <strong>Login Admin Awal:</strong> username <code className="font-bold bg-white px-1.5 py-0.5 rounded border">admin</code> • password <code className="font-bold bg-white px-1.5 py-0.5 rounded border">123</code> *(bisa langsung diubah dari Dashboard Admin)*.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
