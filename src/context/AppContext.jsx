import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const TOKEN_KEY = 'kineticlass_cloud_jwt_v1';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || null;
    } catch {
      return null;
    }
  });
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [students, setStudents] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToast(prev => (prev && prev.msg === msg ? null : prev));
    }, 3800);
  }, []);

  const applyBootstrap = useCallback(data => {
    if (data.currentUser) setCurrentUser(data.currentUser);
    if (Array.isArray(data.users)) setUsers(data.users);
    if (Array.isArray(data.students)) setStudents(data.students);
    if (Array.isArray(data.sessions)) setSessions(data.sessions);
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}) => {
      const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && token) {
        setToken(null);
        setCurrentUser(null);
        try { localStorage.removeItem(TOKEN_KEY); } catch {}
      }
      if (!res.ok) {
        throw new Error(data.error || `Gagal memproses permintaan (${res.status}).`);
      }
      return data;
    },
    [token]
  );

  // Restore session on mount
  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    apiFetch('/api/bootstrap')
      .then(data => {
        if (!cancelled) applyBootstrap(data);
      })
      .catch(() => {
        if (!cancelled) {
          setToken(null);
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [token, apiFetch, applyBootstrap]);

  const refreshData = async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/api/bootstrap');
      applyBootstrap(data);
      showToast('Data terbaru berhasil disinkronkan dari server.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const login = async (username, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Username atau password salah.' };
      }
      try { localStorage.setItem(TOKEN_KEY, data.token); } catch {}
      setToken(data.token);
      applyBootstrap(data);
      showToast(`Selamat datang, ${data.currentUser.fullName}!`);
      return { ok: true, user: data.currentUser };
    } catch {
      return { ok: false, error: 'Tidak dapat terhubung ke server KinetiClass.' };
    }
  };

  const logout = () => {
    try { localStorage.removeItem(TOKEN_KEY); } catch {}
    setToken(null);
    setCurrentUser(null);
    setUsers([]);
    setStudents([]);
    setSessions([]);
  };

  // === ADMIN ACTIONS ===
  const addCoachAccount = async payload => {
    try {
      const data = await apiFetch('/api/admin/coaches', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      applyBootstrap(data);
      showToast(`Akun Pengajar "${payload.fullName}" berhasil disimpan di server!`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const addStudentWithParent = async payload => {
    try {
      const data = await apiFetch('/api/admin/students', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      applyBootstrap(data);
      showToast(`Peserta "${payload.studentName}" & akun Orang Tua berhasil disimpan di server!`);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const updateUserPassword = async (userId, newPassword) => {
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ password: newPassword })
      });
      showToast('Password berhasil diperbarui & dienkripsi di server.');
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const deleteAccount = async userId => {
    try {
      const data = await apiFetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'DELETE'
      });
      applyBootstrap(data);
      showToast('Akun berhasil dihapus dari server.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const createSession = async payload => {
    try {
      const data = await apiFetch('/api/admin/sessions', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      applyBootstrap(data);
      showToast(`Sesi "${payload.title}" berhasil dijadwalkan di server!`);
      return { ok: true };
    } catch (err) {
      showToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const addParticipantToSession = async (sessionId, studentId) => {
    try {
      const data = await apiFetch(`/api/admin/sessions/${encodeURIComponent(sessionId)}/participants`, {
        method: 'POST',
        body: JSON.stringify({ studentId })
      });
      applyBootstrap(data);
      showToast('Peserta ditambahkan ke sesi.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // === COACH ACTIONS ===
  const toggleSessionMovementDone = async (sessionId, movementId) => {
    try {
      const data = await apiFetch(`/api/sessions/${encodeURIComponent(sessionId)}/toggle-movement`, {
        method: 'POST',
        body: JSON.stringify({ movementId })
      });
      applyBootstrap(data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitStudentEvaluation = async (sessionId, studentId, payload) => {
    try {
      const data = await apiFetch(
        `/api/sessions/${encodeURIComponent(sessionId)}/participants/${encodeURIComponent(studentId)}/evaluate`,
        {
          method: 'POST',
          body: JSON.stringify(payload)
        }
      );
      applyBootstrap(data);
      const stu = students.find(s => s.id === studentId);
      showToast(`Report & foto ${stu ? stu.name : 'peserta'} tersimpan di server & langsung tampil di Dashboard Orang Tua!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <AppContext.Provider
      value={{
        users,
        students,
        sessions,
        currentUser,
        loading,
        toast,
        showToast,
        refreshData,
        login,
        logout,
        addCoachAccount,
        addStudentWithParent,
        updateUserPassword,
        deleteAccount,
        createSession,
        addParticipantToSession,
        toggleSessionMovementDone,
        submitStudentEvaluation
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
