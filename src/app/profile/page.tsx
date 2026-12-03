"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const avatars = ["🧑‍🎓", "👨‍💻", "🧑‍🚀", "🦊", "🐼", "🐯", "🐸", "🦁"];

type StudentProfile = {
  id: string;
  full_name: string | null;
  avatar: string;
  xp: number;
  completed_tasks: number;
  grade?: string | null;
};

type LessonCompletion = {
  id: number;
  grade: string;
  subject: string;
  lesson_id: number;
  score: number;
  task_count: number;
  completed_at: string;
};

const lessonTitles: Record<string, Record<number, string>> = {
  "Математика": {
    1: "Қосу және азайту",
    2: "Көбейту",
    3: "Бөлу",
  },
  "Қазақ тілі": {
    1: "Сөз таптары",
  },
  "Жаратылыстану": {
    1: "Табиғат әлемі",
  },
  "Ағылшын": {
    1: "Basic words",
  },
  "Дүниетану": {
    1: "Қазақстан",
  },
};

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingGrade, setSavingGrade] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [history, setHistory] = useState<LessonCompletion[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        const user = data.user;

        if (!active) return;

        setEmail(user.email ?? "");

        const fullName =
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          "Оқушы";

        const metadataGrade = Number(user.user_metadata?.grade);
        const validMetadataGrade =
          Number.isInteger(metadataGrade) &&
          metadataGrade >= 1 &&
          metadataGrade <= 11
            ? metadataGrade
            : 1;

        const { data: existing, error: fetchError } = await supabase
          .from("student_profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (fetchError) {
          throw new Error(fetchError.message);
        }

        if (!active) return;

        let loadedProfile: StudentProfile;

        if (existing) {
          const existingGrade = Number(existing.grade);
          const validGrade =
            Number.isInteger(existingGrade) &&
            existingGrade >= 1 &&
            existingGrade <= 11
              ? existingGrade
              : validMetadataGrade;

          loadedProfile = {
            ...existing,
            grade: validGrade,
          } as StudentProfile;

          setProfile(loadedProfile);
        } else {
          const { data: created, error: insertError } = await supabase
            .from("student_profiles")
            .upsert(
              {
                id: user.id,
                full_name: fullName,
                avatar: "🧑‍🎓",
                xp: 0,
                completed_tasks: 0,
                grade: validMetadataGrade,
              },
              { onConflict: "id", ignoreDuplicates: true }
            )
            .select()
            .maybeSingle();

          if (insertError) {
            throw new Error(insertError.message);
          }

          if (!active) return;

          if (created) {
            loadedProfile = created as StudentProfile;
          } else {
            const { data: retryProfile, error: retryError } = await supabase
              .from("student_profiles")
              .select("*")
              .eq("id", user.id)
              .single();

            if (retryError || !retryProfile) {
              throw new Error(
                retryError?.message || "Профиль табылмады"
              );
            }

            loadedProfile = retryProfile as StudentProfile;
          }

          setProfile(loadedProfile);
        }

        const { data: completions, error: historyFetchError } =
          await supabase
            .from("student_lesson_completions")
            .select("*")
            .eq("user_id", user.id)
            .order("completed_at", { ascending: false });

        if (historyFetchError) {
          throw new Error(historyFetchError.message);
        }

        if (!active) return;

        setHistory((completions || []) as LessonCompletion[]);
        setHistoryError("");
      } catch (error) {
        console.error("Профильді жүктеу қатесі:", error);

        if (active) {
          setHistoryError(
            "Оқу тарихын жүктеу мүмкін болмады. Кейінірек қайталап көр."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          setHistoryLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  async function changeAvatar(value: string) {
    if (!profile || saving || !avatars.includes(value)) return;

    setSaving(true);

    try {
      const { data, error } = await supabase
        .from("student_profiles")
        .update({
          avatar: value,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data as StudentProfile);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Белгісіз қате";

      alert("Аватарды сақтау мүмкін болмады: " + message);
    } finally {
      setSaving(false);
    }
  }

  async function changeGrade(value: string) {
    if (!profile || savingGrade) return;

    const newGrade = Number(value);

    if (!Number.isInteger(newGrade) || newGrade < 1 || newGrade > 11) {
      return;
    }

    setSavingGrade(true);

    try {
      const { data, error } = await supabase
        .from("student_profiles")
        .update({
          grade: newGrade,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select()
        .single();

      if (error) throw error;

      setProfile(data as StudentProfile);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Белгісіз қате";

      alert("Сыныпты сақтау мүмкін болмады: " + message);
    } finally {
      setSavingGrade(false);
    }
  }

  async function handleLogout() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Шығу мүмкін болмады: " + error.message);
      setSigningOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d1b] text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />
          <p className="text-slate-400">Профиль жүктелуде...</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d1b] px-5 text-white">
        <div className="max-w-md text-center">
          <p className="text-xl font-bold">
            Профильді жүктеу мүмкін болмады
          </p>
          <p className="mt-3 text-sm text-slate-400">
            Браузер консолі мен терминалдағы қатені тексер.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-bold"
          >
            Қайта жүктеу
          </button>
        </div>
      </main>
    );
  }

  const level = Math.floor(profile.xp / 100) + 1;
  const currentXP = profile.xp % 100;

  const achievements = [
    {
      icon: "🌱",
      title: "Алғашқы қадам",
      description: "Бір тапсырма орында",
      unlocked: profile.completed_tasks >= 1,
    },
    {
      icon: "⭐",
      title: "50 XP",
      description: "50 ұпай жина",
      unlocked: profile.xp >= 50,
    },
    {
      icon: "🔥",
      title: "Білімге құштар",
      description: "10 тапсырма орында",
      unlocked: profile.completed_tasks >= 10,
    },
    {
      icon: "🏆",
      title: "100 XP",
      description: "100 ұпай жина",
      unlocked: profile.xp >= 100,
    },
  ];

  function formatDate(value: string) {
    return new Intl.DateTimeFormat("kk-KZ", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "Asia/Almaty",
    }).format(new Date(value));
  }

  return (
    <main className="min-h-screen bg-[#080d1b] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10"
          >
            ← Басты бет
          </Link>

          <span className="font-bold tracking-wide text-blue-400">
            TREELAND STUDY
          </span>
        </div>

        <section className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-3xl border border-white/15 bg-white/10 text-6xl shadow-xl">
              {profile.avatar}
            </div>

            <div className="text-center sm:text-left">
              <span className="rounded-full bg-blue-400/10 px-3 py-1 text-xs font-bold text-blue-300">
                TREELAND ОҚУШЫСЫ
              </span>

              <h1 className="mt-4 text-3xl font-black sm:text-4xl">
                {profile.full_name || "Оқушы"}
              </h1>

              <p className="mt-2 break-all text-sm text-slate-400">
                {email}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <span className="rounded-xl bg-yellow-400/10 px-4 py-2 font-bold text-yellow-300">
                  🏅 {level}-деңгей
                </span>

                <span className="rounded-xl bg-purple-400/10 px-4 py-2 font-bold text-purple-300">
                  🎓 {profile.grade}-сынып
                </span>
              </div>
            </div>
          </div>

          <div className="relative mt-8 border-t border-white/10 pt-6">
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Оқитын сыныбың
            </p>

            <select
              value={profile.grade ?? ""}
              onChange={(e) => changeGrade(e.target.value)}
              disabled={savingGrade}
              className="w-full max-w-xs rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500 disabled:opacity-50"
            >
              {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
                <option key={g} value={g}>
                  {g}-сынып
                </option>
              ))}
            </select>

            {savingGrade && (
              <p className="mt-2 text-xs text-slate-400">
                Сынып сақталуда...
              </p>
            )}
          </div>

          <div className="relative mt-8 border-t border-white/10 pt-6">
            <p className="mb-3 text-sm font-semibold text-slate-300">
              Аватарыңды таңда
            </p>

            <div className="flex flex-wrap gap-2">
              {avatars.map((item) => (
                <button
                  key={item}
                  onClick={() => changeAvatar(item)}
                  disabled={saving}
                  aria-label={`Аватар ${item}`}
                  aria-pressed={profile.avatar === item}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border text-2xl transition disabled:opacity-50 ${
                    profile.avatar === item
                      ? "border-blue-400 bg-blue-500/20"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {saving && (
              <p className="mt-2 text-xs text-slate-400">
                Сақталуда...
              </p>
            )}
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Жиналған XP</p>
            <p className="mt-3 text-3xl font-black text-blue-400">
              {profile.xp}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Деңгей</p>
            <p className="mt-3 text-3xl font-black text-yellow-400">
              {level}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">
              Орындалған тапсырма
            </p>
            <p className="mt-3 text-3xl font-black text-green-400">
              {profile.completed_tasks}
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">🚀 Келесі деңгей</h2>
              <p className="mt-1 text-sm text-slate-400">
                Келесі деңгейге тағы {100 - currentXP} XP қажет.
              </p>
            </div>

            <span className="font-black text-blue-400">
              {currentXP}/100 XP
            </span>
          </div>

          <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-700"
              style={{ width: `${currentXP}%` }}
            />
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">📚 Оқу тарихы</h2>
              <p className="mt-1 text-sm text-slate-400">
                Сен орындаған сабақтар
              </p>
            </div>

            <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-300">
              {history.length} сабақ
            </span>
          </div>

          {historyLoading ? (
            <p className="mt-6 text-center text-sm text-slate-400">
              Оқу тарихы жүктелуде...
            </p>
          ) : historyError ? (
            <p className="mt-6 rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
              {historyError}
            </p>
          ) : history.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-white/10 p-8 text-center">
              <span className="text-4xl">📖</span>
              <p className="mt-3 font-bold">
                Әзірге аяқталған сабақ жоқ
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Бірінші сабағыңды орындап, оқу тарихыңды баста!
              </p>
              <Link
                href="/lessons"
                className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 font-bold transition hover:bg-blue-500"
              >
                Сабаққа өту
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {history.map((item) => {
                const title =
                  lessonTitles[item.subject]?.[item.lesson_id] ||
                  `Сабақ #${item.lesson_id}`;

                const correctAnswers = Math.min(
                  item.task_count,
                  Math.floor(item.score / 10)
                );

                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="font-bold text-white">{title}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          {item.subject} · {item.grade}-сынып
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(item.completed_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-lg bg-green-500/10 px-3 py-2 text-sm font-bold text-green-400">
                          ✓ {correctAnswers}/{item.task_count}
                        </span>
                        <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm font-bold text-blue-400">
                          ⭐ {item.score} XP
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-slate-900 p-6">
          <h2 className="text-xl font-bold">🏆 Жетістіктер</h2>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {achievements.map((item) => (
              <div
                key={item.title}
                className={`flex items-center gap-4 rounded-xl border p-4 ${
                  item.unlocked
                    ? "border-yellow-400/20 bg-yellow-400/5"
                    : "border-white/5 bg-white/[0.02] opacity-50"
                }`}
              >
                <span className="text-2xl">
                  {item.unlocked ? item.icon : "🔒"}
                </span>

                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>

                {item.unlocked && (
                  <span className="ml-auto text-xs text-green-400">
                    Ашық
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex-1 rounded-xl bg-blue-600 px-5 py-4 text-center font-bold transition hover:bg-blue-500"
          >
            📚 Сабаққа оралу
          </Link>

          <button
            onClick={handleLogout}
            disabled={signingOut}
            className="flex-1 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 font-bold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            {signingOut ? "Шығып жатыр..." : "Аккаунттан шығу"}
          </button>
        </section>

        <p className="mt-8 text-center text-xs text-slate-600">
          Treeland Study · Білім — болашақтың кілті
        </p>
      </div>
    </main>
  );
}

