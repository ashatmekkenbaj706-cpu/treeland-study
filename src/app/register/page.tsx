
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("1");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (password.length < 6) {
      setMessage("Құпиясөз кемінде 6 таңбадан тұруы керек.");
      setLoading(false);
      return;
    }

    const selectedGrade = Number(grade);

    if (selectedGrade < 1 || selectedGrade > 11) {
      setMessage("1–11 сыныптың бірін таңда.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          grade: selectedGrade,
        },
      },
    });

    if (error) {
      setMessage("Қате: " + error.message);
      setLoading(false);
      return;
    }

    // Егер аккаунт бірден авторизацияланса, профильді де сақтаймыз.
    if (data.session && data.user) {
      const { error: profileError } = await supabase
        .from("student_profiles")
        .upsert(
          {
            id: data.user.id,
            full_name: name.trim(),
            grade: selectedGrade,
          },
          { onConflict: "id" }
        );

      if (profileError) {
        console.error("Профильді сақтау қатесі:", profileError.message);
      }
    }

    setLoading(false);

    if (data.session) {
      setMessage(
        "Тіркелу сәтті аяқталды! Сыныбың: " +
          selectedGrade +
          ". Енді жүйеге кіре аласың."
      );
    } else {
      setMessage(
        "Тіркелу сұранысы қабылданды! " +
          selectedGrade +
          "-сынып таңдалды. Электрондық поштаңа растау хаты келуі мүмкін."
      );
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-5 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-black">
            T
          </div>

          <h1 className="text-3xl font-bold">Treeland Study</h1>
          <p className="mt-2 text-slate-400">Жаңа аккаунт ашу</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Атың
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Атыңды енгіз"
              maxLength={60}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Сыныбың
            </label>
            <select
              required
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-500"
            >
              {Array.from({ length: 11 }, (_, i) => i + 1).map((g) => (
                <option key={g} value={g}>
                  {g}-сынып
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500">
              Өзің оқитын сыныпты таңда.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Электрондық пошта
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Құпиясөз
            </label>
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Кемінде 6 таңба"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Тіркеліп жатыр..." : "Тіркелу"}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-xl bg-slate-800 p-3 text-center text-sm text-slate-200">
            {message}
          </p>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          Аккаунтың бар ма?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-400 hover:underline"
          >
            Кіру
          </Link>
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-sm text-slate-500 hover:text-white"
        >
          ← Басты бетке қайту
        </Link>
      </div>
    </main>
  );
}
