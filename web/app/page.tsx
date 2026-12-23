'use client';

import { useEffect, useState, FormEvent } from 'react';

type Player = {
  id: number;
  name: string;
  jerseyNumber: number;
  position: string;
  status: string;
  phone: string;
  email: string;
};

type TrainingSession = {
  id: number;
  date: string;
  focus: string;
  durationMinutes: number;
  notes: string;
};

type Tournament = {
  id: number;
  name: string;
  date: string;
  location: string;
  selectedPlayerIds: string;
};

type PlayerMatchStat = {
  id?: number;
  playerId: number;
  playerName: string;
  minutesPlayed: number;
  goals: number;
  assists: number;
  yellowCards: number;
  rating: number;
  evaluation: string;
};

type MatchReport = {
  id: number;
  tournamentId: number;
  opponent: string;
  score: string;
  date: string;
  notes: string;
  stats: PlayerMatchStat[];
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'https://futsal-hub-production.up.railway.app';

const PLAYERS_API = `${API_BASE}/api/Players`;
const SESSIONS_API = `${API_BASE}/api/TrainingSessions`;
const TOURNAMENTS_API = `${API_BASE}/api/Tournaments`;
const MATCHES_API = `${API_BASE}/api/MatchReports`;

const statusBadge: Record<string, string> = {
  Fit: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
  Cedera: 'bg-rose-500/10 text-rose-700 border-rose-500/30',
  Istirahat: 'bg-amber-500/10 text-amber-700 border-amber-500/30',
};

const positionBadge: Record<string, string> = {
  GK: 'bg-violet-50 text-violet-700 border-violet-200',
  Anchor: 'bg-sky-50 text-sky-700 border-sky-200',
  Flank: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pivot: 'bg-orange-50 text-orange-700 border-orange-200',
};

function formatWaNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  return digits;
}

function ratingStyle(rating: number) {
  if (rating >= 8) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (rating >= 7) return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<
    'players' | 'sessions' | 'tournaments' | 'matches'
  >('players');

  // State Skuad
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState('');
  const [position, setPosition] = useState('Pivot');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [loadingPlayers, setLoadingPlayers] = useState(true);

  // State Sesi Latihan
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [date, setDate] = useState('');
  const [focus, setFocus] = useState('Conditioning & RSA');
  const [durationMinutes, setDurationMinutes] = useState('90');
  const [notes, setNotes] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);

  // State Turnamen
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [tourName, setTourName] = useState('');
  const [tourDate, setTourDate] = useState('');
  const [tourLocation, setTourLocation] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loadingTournaments, setLoadingTournaments] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // State Analis Match
  const [matches, setMatches] = useState<MatchReport[]>([]);
  const [matchTournamentId, setMatchTournamentId] = useState<number>(0);
  const [opponent, setOpponent] = useState('');
  const [score, setScore] = useState('');
  const [matchDate, setMatchDate] = useState('');
  const [matchNotes, setMatchNotes] = useState('');
  const [draftStats, setDraftStats] = useState<Record<number, PlayerMatchStat>>({});

  async function fetchPlayers() {
    try {
      const res = await fetch(PLAYERS_API);
      const data = await res.json();
      setPlayers(data);
    } catch (err) {
      console.error('Gagal ambil data pemain:', err);
    } finally {
      setLoadingPlayers(false);
    }
  }

  async function fetchSessions() {
    try {
      const res = await fetch(SESSIONS_API);
      const data = await res.json();
      setSessions(data);
    } catch (err) {
      console.error('Gagal ambil sesi latihan:', err);
    } finally {
      setLoadingSessions(false);
    }
  }

  async function fetchTournaments() {
    try {
      const res = await fetch(TOURNAMENTS_API);
      const data = await res.json();
      setTournaments(data);
    } catch (err) {
      console.error('Gagal ambil turnamen:', err);
    } finally {
      setLoadingTournaments(false);
    }
  }

  async function fetchMatches() {
    try {
      const res = await fetch(MATCHES_API);
      const data = await res.json();
      setMatches(data);
    } catch (err) {
      console.error('Gagal ambil match report:', err);
    }
  }

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setDate((prev) => prev || today);
    setTourDate((prev) => prev || today);
    setMatchDate((prev) => prev || today);

    fetchPlayers();
    fetchSessions();
    fetchTournaments();
    fetchMatches();
  }, []);

  async function handleAddPlayer(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !jerseyNumber) return;

    const res = await fetch(PLAYERS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        jerseyNumber: Number(jerseyNumber),
        position,
        status: 'Fit',
        phone: phone.trim(),
        email: email.trim(),
      }),
    });

    if (res.ok) {
      setName('');
      setJerseyNumber('');
      setPhone('');
      setEmail('');
      fetchPlayers();
    }
  }

  async function handleStatusChange(player: Player, newStatus: string) {
    const res = await fetch(`${PLAYERS_API}/${player.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...player, status: newStatus }),
    });

    if (res.ok) fetchPlayers();
  }

  async function handleDeletePlayer(id: number) {
    const res = await fetch(`${PLAYERS_API}/${id}`, { method: 'DELETE' });
    if (res.ok) fetchPlayers();
  }

  async function handleAddSession(e: FormEvent) {
    e.preventDefault();
    if (!date || !durationMinutes) return;

    const res = await fetch(SESSIONS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date,
        focus,
        durationMinutes: Number(durationMinutes),
        notes: notes.trim(),
      }),
    });

    if (res.ok) {
      setNotes('');
      fetchSessions();
    }
  }

  async function handleDeleteSession(id: number) {
    const res = await fetch(`${SESSIONS_API}/${id}`, { method: 'DELETE' });
    if (res.ok) fetchSessions();
  }

  function togglePlayerSelection(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAddTournament(e: FormEvent) {
    e.preventDefault();
    if (!tourName.trim() || !tourDate) return;

    const res = await fetch(TOURNAMENTS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: tourName.trim(),
        date: tourDate,
        location: tourLocation.trim(),
        selectedPlayerIds: selectedIds.join(','),
      }),
    });

    if (res.ok) {
      setTourName('');
      setTourLocation('');
      setSelectedIds([]);
      fetchTournaments();
    }
  }

  async function handleDeleteTournament(id: number) {
    const res = await fetch(`${TOURNAMENTS_API}/${id}`, { method: 'DELETE' });
    if (res.ok) fetchTournaments();
  }

  function updatePlayerStat(player: Player, patch: Partial<PlayerMatchStat>) {
    setDraftStats((prev) => {
      const current = prev[player.id] ?? {
        playerId: player.id,
        playerName: player.name,
        minutesPlayed: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        rating: 7.0,
        evaluation: '',
      };
      return {
        ...prev,
        [player.id]: { ...current, ...patch },
      };
    });
  }

  async function handleAddMatch(e: FormEvent) {
    e.preventDefault();
    const targetTournamentId = matchTournamentId || tournaments[0]?.id;
    if (!targetTournamentId || !opponent.trim()) return;

    const statsPayload = Object.values(draftStats).filter(
      (s) =>
        s.minutesPlayed > 0 ||
        s.goals > 0 ||
        s.assists > 0 ||
        s.evaluation.trim() !== ''
    );

    const res = await fetch(MATCHES_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tournamentId: targetTournamentId,
        opponent: opponent.trim(),
        score: score.trim() || '-',
        date: matchDate,
        notes: matchNotes.trim(),
        stats: statsPayload,
      }),
    });

    if (res.ok) {
      setOpponent('');
      setScore('');
      setMatchNotes('');
      setDraftStats({});
      fetchMatches();
    }
  }

  function buildWaLink(player: Player, tournament: Tournament) {
    const target = formatWaNumber(player.phone);
    const message =
      `Halo ${player.name} (#${player.jerseyNumber}),\n\n` +
      `Selamat! Kamu terpilih masuk skuad *Dellascho* untuk turnamen *${tournament.name}*.\n` +
      `Tanggal: ${tournament.date}\n` +
      `Lokasi: ${tournament.location || '-'}\n\n` +
      `Mohon konfirmasi kehadiran ya. Tetap jaga kondisi!`;
    return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
  }

  async function copyGroupAnnouncement(tournament: Tournament, calledPlayers: Player[]) {
    const listText =
      calledPlayers.length > 0
        ? calledPlayers.map((p) => `- #${p.jerseyNumber} ${p.name} (${p.position})`).join('\n')
        : '- Belum ada daftar pemain';

    const text =
      `*SKUAD DELLASCHO — ${tournament.name.toUpperCase()}*\n` +
      `Tanggal: ${tournament.date}\n` +
      `Lokasi: ${tournament.location || '-'}\n\n` +
      `${listText}\n\n` +
      `Mohon konfirmasi kehadiran di grup ya.`;

    await navigator.clipboard.writeText(text);
    setCopiedId(tournament.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  const fitCount = players.filter((p) => p.status === 'Fit').length;
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const tabs: { key: 'players' | 'sessions' | 'tournaments' | 'matches'; label: string; count: number }[] = [
    { key: 'players', label: 'Skuad', count: players.length },
    { key: 'sessions', label: 'Sesi Latihan', count: sessions.length },
    { key: 'tournaments', label: 'Turnamen & WA', count: tournaments.length },
    { key: 'matches', label: 'Analis Match', count: matches.length },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6f9] pb-16 text-slate-900">
      {/* Top Matchday Hero */}
      <header className="border-b border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Dellascho Futsal Hub • API Online
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Panel Pelatih &amp; Operasional Tim
              </h1>
              <p className="max-w-xl text-sm text-slate-300">
                Dashboard tim & pemain: skuad, latihan, WA turnamen, sama match.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm md:self-auto">
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Match Logs</div>
                <div className="text-lg font-extrabold text-white">{matches.length} Laga</div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">Turnamen</div>
                <div className="text-lg font-extrabold text-emerald-300">{tournaments.length} Event</div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="mt-7 flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-emerald-400 text-slate-950 shadow-sm shadow-emerald-500/20'
                      : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${
                      active ? 'bg-slate-950/15 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-7 sm:px-6">
        {/* KPI Ringkas */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Pemain Fit
              </p>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                Ready
              </span>
            </div>
            <p className="mt-2 text-3xl font-black text-emerald-600">
              {fitCount} <span className="text-lg font-semibold text-slate-400">/ {players.length}</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Siap dipanggil untuk turnamen</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Sesi Tercatat
              </p>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                Log
              </span>
            </div>
            <p className="mt-2 text-3xl font-black text-slate-900">{sessions.length}</p>
            <p className="mt-1 text-xs text-slate-500">Conditioning, taktik &amp; sparring</p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Akumulasi Durasi
              </p>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                Volume
              </span>
            </div>
            <p className="mt-2 text-3xl font-black text-blue-600">
              {totalMinutes} <span className="text-base font-semibold text-slate-500">mnt</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">Total waktu latihan tim</p>
          </div>
        </section>

        {/* TAB 1: SKUAD */}
        {activeTab === 'players' && (
          <section className="space-y-6">
            <form
              onSubmit={handleAddPlayer}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Tambah Pemain Baru</h2>
                  <p className="text-xs text-slate-500">
                    Lengkapi nomor WA agar panggilan turnamen bisa langsung dikirim.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="Nama pemain"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 sm:col-span-4"
                />
                <input
                  type="number"
                  placeholder="No. Punggung"
                  value={jerseyNumber}
                  onChange={(e) => setJerseyNumber(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 sm:col-span-2"
                />
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 sm:col-span-2"
                >
                  <option>GK</option>
                  <option>Anchor</option>
                  <option>Flank</option>
                  <option>Pivot</option>
                </select>
                <input
                  type="text"
                  placeholder="No. WA (628xxx)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 sm:col-span-4"
                />
                <input
                  type="email"
                  placeholder="Email pemain (opsional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-slate-900 sm:col-span-8"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:col-span-4"
                >
                  + Tambah Pemain
                </button>
              </div>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">No</th>
                    <th className="px-6 py-3.5">Pemain</th>
                    <th className="px-6 py-3.5">Posisi</th>
                    <th className="px-6 py-3.5">Kontak</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingPlayers ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        Memuat data pemain...
                      </td>
                    </tr>
                  ) : players.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                        Belum ada data pemain.
                      </td>
                    </tr>
                  ) : (
                    players.map((p) => (
                      <tr key={p.id} className="transition hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-lg bg-slate-900 px-2 font-mono text-xs font-extrabold text-emerald-300">
                            #{p.jerseyNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                              positionBadge[p.position] ?? 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          >
                            {p.position}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <div className="font-medium text-slate-700">{p.phone || '-'}</div>
                          {p.email && <div className="text-slate-400">{p.email}</div>}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={p.status}
                            onChange={(e) => handleStatusChange(p, e.target.value)}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none ${
                              statusBadge[p.status] ?? 'border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            <option value="Fit">Fit</option>
                            <option value="Cedera">Cedera</option>
                            <option value="Istirahat">Istirahat</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeletePlayer(p.id)}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: SESI LATIHAN */}
        {activeTab === 'sessions' && (
          <section className="space-y-6">
            <form
              onSubmit={handleAddSession}
              className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:grid-cols-4"
            >
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
              <select
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              >
                <option>Conditioning &amp; RSA</option>
                <option>Taktik &amp; Finishing</option>
                <option>Sparring Match</option>
              </select>
              <input
                type="number"
                placeholder="Durasi (menit)"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                required
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                + Catat Sesi
              </button>
              <input
                type="text"
                placeholder="Catatan pelatih (opsional, misal: evaluasi transisi bertahan)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900 sm:col-span-4"
              />
            </form>

            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Tanggal</th>
                    <th className="px-6 py-3.5">Fokus</th>
                    <th className="px-6 py-3.5">Durasi</th>
                    <th className="px-6 py-3.5">Catatan</th>
                    <th className="px-6 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loadingSessions ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        Memuat sesi latihan...
                      </td>
                    </tr>
                  ) : sessions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        Belum ada catatan sesi latihan.
                      </td>
                    </tr>
                  ) : (
                    sessions.map((s) => (
                      <tr key={s.id} className="transition hover:bg-slate-50">
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-slate-600">
                          {s.date}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">{s.focus}</td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                            {s.durationMinutes} mnt
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{s.notes || '-'}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteSession(s.id)}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: TURNAMEN & WA */}
        {activeTab === 'tournaments' && (
          <section className="space-y-6">
            <form
              onSubmit={handleAddTournament}
              className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Nama turnamen (misal: AXIS Nation Cup)"
                  value={tourName}
                  onChange={(e) => setTourName(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
                <input
                  type="date"
                  value={tourDate}
                  onChange={(e) => setTourDate(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  placeholder="Lokasi / Venue"
                  value={tourLocation}
                  onChange={(e) => setTourLocation(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pilih Pemain yang Dipanggil ({selectedIds.length} dipilih)
                </p>
                {players.length === 0 ? (
                  <p className="text-sm text-slate-500">Tambahkan pemain dulu di tab Skuad.</p>
                ) : (
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {players.map((p) => {
                      const checked = selectedIds.includes(p.id);
                      return (
                        <label
                          key={p.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50/70'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePlayerSelection(p.id)}
                            className="h-4 w-4 accent-emerald-600"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-bold text-slate-900">
                              #{p.jerseyNumber} {p.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {p.position} • {p.status}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                + Simpan Turnamen &amp; Skuad Terpilih
              </button>
            </form>

            <div className="space-y-4">
              {loadingTournaments ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  Memuat daftar turnamen...
                </div>
              ) : tournaments.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                  Belum ada turnamen tercatat.
                </div>
              ) : (
                tournaments.map((t) => {
                  const ids = t.selectedPlayerIds
                    ? t.selectedPlayerIds.split(',').map(Number).filter(Boolean)
                    : [];
                  const calledPlayers = players.filter((p) => ids.includes(p.id));

                  return (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900">{t.name}</h3>
                          <p className="text-xs text-slate-500">
                            {t.date} • {t.location || 'Lokasi belum diisi'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => copyGroupAnnouncement(t, calledPlayers)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            {copiedId === t.id ? 'Tersalin!' : 'Salin Teks Grup'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTournament(t.id)}
                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Skuad Terpilih ({calledPlayers.length})
                        </p>
                        {calledPlayers.length === 0 ? (
                          <p className="text-sm text-slate-500">Belum ada pemain yang dipilih.</p>
                        ) : (
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {calledPlayers.map((p) => (
                              <div
                                key={p.id}
                                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                              >
                                <div>
                                  <span className="font-mono font-bold text-slate-900">
                                    #{p.jerseyNumber}
                                  </span>{' '}
                                  <span className="font-semibold text-slate-900">{p.name}</span>
                                  <div className="text-xs text-slate-500">
                                    {p.phone ? p.phone : 'No. WA belum diisi'}
                                  </div>
                                </div>
                                {p.phone ? (
                                  <a
                                    href={buildWaLink(p, t)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                                  >
                                    Kirim WA
                                  </a>
                                ) : (
                                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-400">
                                    No WA -
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {/* TAB 4: ANALIS MATCH */}
        {activeTab === 'matches' && (
          <section className="space-y-6">
            <form
              onSubmit={handleAddMatch}
              className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="grid gap-3 sm:grid-cols-4">
                <select
                  value={matchTournamentId || tournaments[0]?.id || ''}
                  onChange={(e) => setMatchTournamentId(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                >
                  {tournaments.length === 0 ? (
                    <option value="">Buat turnamen dulu</option>
                  ) : (
                    tournaments.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))
                  )}
                </select>
                <input
                  type="text"
                  placeholder="Lawan (misal: SMAN 88)"
                  value={opponent}
                  onChange={(e) => setOpponent(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  placeholder="Skor (misal: 4-2)"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
                <input
                  type="date"
                  value={matchDate}
                  onChange={(e) => setMatchDate(e.target.value)}
                  required
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
                />
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Pemain</th>
                      <th className="px-3 py-2.5">Menit</th>
                      <th className="px-3 py-2.5">Gol</th>
                      <th className="px-3 py-2.5">Assist</th>
                      <th className="px-3 py-2.5">KK</th>
                      <th className="px-3 py-2.5">Rating</th>
                      <th className="px-4 py-2.5">Catatan Evaluasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {players.map((p) => {
                      const st = draftStats[p.id];
                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            #{p.jerseyNumber} {p.name}
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={st?.minutesPlayed ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { minutesPlayed: Number(e.target.value) })
                              }
                              className="w-16 rounded-lg border border-slate-300 px-2 py-1"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={st?.goals ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { goals: Number(e.target.value) })
                              }
                              className="w-14 rounded-lg border border-slate-300 px-2 py-1"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={st?.assists ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { assists: Number(e.target.value) })
                              }
                              className="w-14 rounded-lg border border-slate-300 px-2 py-1"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              min={0}
                              placeholder="0"
                              value={st?.yellowCards ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { yellowCards: Number(e.target.value) })
                              }
                              className="w-14 rounded-lg border border-slate-300 px-2 py-1"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              type="number"
                              step="0.5"
                              min={1}
                              max={10}
                              placeholder="7.0"
                              value={st?.rating ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { rating: Number(e.target.value) })
                              }
                              className="w-16 rounded-lg border border-slate-300 px-2 py-1"
                            />
                          </td>
                          <td className="px-4 py-2">
                            <input
                              type="text"
                              placeholder="Transisi, pressing, finishing..."
                              value={st?.evaluation ?? ''}
                              onChange={(e) =>
                                updatePlayerStat(p, { evaluation: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-300 px-2.5 py-1"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <input
                type="text"
                placeholder="Catatan umum match (opsional)"
                value={matchNotes}
                onChange={(e) => setMatchNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-slate-900"
              />

              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                + Simpan Laporan Match
              </button>
            </form>

            <div className="space-y-4">
              {matches.map((m) => {
                const tourLabel =
                  tournaments.find((t) => t.id === m.tournamentId)?.name ?? 'Turnamen';
                return (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {tourLabel}
                        </span>
                        <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
                          vs {m.opponent}{' '}
                          <span className="ml-1 rounded-lg bg-emerald-50 px-2.5 py-0.5 font-mono text-base text-emerald-700">
                            {m.score}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-500">{m.date}</p>
                      </div>
                    </div>
                    {m.notes && <p className="mt-2.5 text-sm text-slate-600">{m.notes}</p>}

                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {m.stats.map((st, idx) => (
                        <div
                          key={st.id ?? idx}
                          className="rounded-xl border border-slate-200/90 bg-slate-50/40 px-4 py-3 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>{st.playerName}</span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 ${ratingStyle(st.rating)}`}
                            >
                              {st.rating.toFixed(1)}
                            </span>
                          </div>
                          <div className="mt-1.5 text-slate-500">
                            {st.minutesPlayed} mnt • {st.goals}G {st.assists}A • {st.yellowCards} KK
                          </div>
                          {st.evaluation && (
                            <div className="mt-1 text-slate-600">{st.evaluation}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}