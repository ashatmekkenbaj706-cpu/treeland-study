
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  GraduationCap,
  Users,
  BookOpen,
  BarChart3,
  LogOut,
  Loader2,
  LockKeyhole,
} from "lucide-react";

type StaffRole = "admin" | "teacher";

export default function StaffPage() {
  const router = useRouter();

  const [role, setRole] = useState<StaffRole | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkStaff() {
      try {
        const { data, error: authError } = await supabase.auth.getUser();

        if (authError || !data.user) {
          router.replace("/login");
          return;
        }

        const user = data.user;

        const { data: staff, error: roleError } = await supabase
          .from("staff_roles")
          .select("role")
          .eq("user_id", user.id)
          .maybeSingle();

        if (roleError) throw roleError;

        if (!active) return;

        if (!staff || !["admin", "teacher"].includes(staff.role)) {
          setError("Бұл бөлімге кіруге рұқсатың жоқ.");
          return;
        }

        setRole(staff.role as StaffRole);
        setName(
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email ||
          "Персонал"
        );
      } catch (err) {
        console.error(err);
        if (active) {
          setError("Рөлді тексеру мүмкін болмады. Қайта жүктеп көр.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkStaff();

    return () => {
      active = false;
    };
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d1b] text-white">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-400" />
          <p className="mt-4 text-slate-400">Рұқсат тексерілуде...</p>
        </div>
      </main>
    );
  }

  if (error || !role) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d1b] px-5 text-white">
        <div className="max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
          <LockKeyhole className="mx-auto h-14 w-14 text-red-400" />
          <h1 className="mt-5 text-2xl font-black">Қол жеткізу шектелген</h1>
          <p className="mt-3 text-sm text-slate-400">
            {error || "Персонал рөлі табылмады."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-bold"
          >
            Басты бетке оралу
          </Link>
        </div>
      </main>
    );
  }

  const isAdmin = role === "admin";

  const cards = [
    {
      title: "Оқушылар",
      description: "Оқушылар тізімін қарау",
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Сабақтар",
      description: "Оқу материалдарын басқару",
      icon: BookOpen,
      color: "text-green-400",
    },
    {
      title: "Статистика",
      description: "Оқу нәтижелерін бақылау",
      icon: BarChart3,
      color: "text-purple-400",
    },
    ...(isAdmin
      ? [
          {
            title: "Персонал",
            description: "Мұғалімдер мен рөлдерді басқару",
            icon: ShieldCheck,
            color: "text-yellow-400",
          },
        ]
      : []),
  ];

  return (
    <main className="min-h-screen bg-[#080d1b] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-xl font-black tracking-wide text-blue-400">
            TREELAND STUDY
          </Link>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-300 hover:bg-red-500/20"
          >
            <LogOut size={17} />
            Шығу
          </button>
        </header>

        <section className="mt-10 rounded-3xl border border-white/10 bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 p-7 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-blue-500/15 p-3">
              {isAdmin ? (
                <ShieldCheck className="h-8 w-8 text-blue-400" />
              ) : (
                <GraduationCap className="h-8 w-8 text-blue-400" />
              )}
            </div>
            <span className="rounded-full bg-blue-400/10 px-4 py-2 text-sm font-bold text-blue-300">
              {isAdmin ? "ADMIN" : "TEACHER"}
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-black sm:text-4xl">
            Қош келдің, {name}!
          </h1>

          <p className="mt-3 text-slate-400">
            Treeland Study персонал басқару панелі
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-black">Басқару бөлімі</h2>
          <p className="mt-2 text-sm text-slate-400">
            Қажетті бөлімді таңда
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/10 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  <Icon className={`h-9 w-9 ${card.color}`} />
                  <h3 className="mt-5 text-lg font-bold">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    {card.description}
                  </p>
                  <span className="mt-5 inline-block text-xs font-bold text-slate-500">
                    Келесі модульде ашылады
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <footer className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-slate-600">
          Treeland Study · Персонал панелі
        </footer>
      </div>
    </main>
  );
}
