
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  Calculator,
  Clock3,
  Target,
  CheckCircle2,
  Atom,
  FlaskConical,
  Globe,
  Languages,
  Scale,
  Laptop,
  ChevronRight,
} from "lucide-react";

const compulsorySubjects = [
  { name: "Қазақстан тарихы", tasks: 20, icon: BookOpen },
  { name: "Оқу сауаттылығы", tasks: 10, icon: Languages },
  { name: "Математикалық сауаттылық", tasks: 10, icon: Calculator },
];

const allSubjects = [
  { name: "Қазақстан тарихы", slug: "kazakhstan-history", type: "Міндетті пән" },
  { name: "Оқу сауаттылығы", slug: "reading-literacy", type: "Міндетті пән" },
  { name: "Математикалық сауаттылық", slug: "math-literacy", type: "Міндетті пән" },
  { name: "Математика", slug: "mathematics", type: "Бейіндік пән" },
  { name: "Физика", slug: "physics", type: "Бейіндік пән" },
  { name: "Информатика", slug: "informatics", type: "Бейіндік пән" },
  { name: "Биология", slug: "biology", type: "Бейіндік пән" },
  { name: "Химия", slug: "chemistry", type: "Бейіндік пән" },
  { name: "География", slug: "geography", type: "Бейіндік пән" },
  { name: "Дүниежүзі тарихы", slug: "world-history", type: "Бейіндік пән" },
  { name: "Құқық негіздері", slug: "law", type: "Бейіндік пән" },
  { name: "Қазақ тілі", slug: "kazakh-language", type: "Бейіндік пән" },
  { name: "Қазақ әдебиеті", slug: "kazakh-literature", type: "Бейіндік пән" },
  { name: "Орыс тілі", slug: "russian-language", type: "Бейіндік пән" },
  { name: "Орыс әдебиеті", slug: "russian-literature", type: "Бейіндік пән" },
  { name: "Шетел тілі", slug: "foreign-language", type: "Бейіндік пән" },
];

const combinations = [
  { id: "math-physics", first: "Математика", second: "Физика", icon: Atom },
  { id: "math-informatics", first: "Математика", second: "Информатика", icon: Laptop },
  { id: "math-geography", first: "Математика", second: "География", icon: Globe },
  { id: "biology-chemistry", first: "Биология", second: "Химия", icon: FlaskConical },
  { id: "biology-geography", first: "Биология", second: "География", icon: Globe },
  { id: "foreign-world", first: "Шетел тілі", second: "Дүниежүзі тарихы", icon: Languages },
  { id: "geography-foreign", first: "География", second: "Шетел тілі", icon: Globe },
  { id: "world-law", first: "Дүниежүзі тарихы", second: "Құқық негіздері", icon: Scale },
  { id: "world-geography", first: "Дүниежүзі тарихы", second: "География", icon: Globe },
  { id: "language-literature", first: "Қазақ тілі / Орыс тілі", second: "Қазақ әдебиеті / Орыс әдебиеті", icon: BookOpen },
  { id: "chemistry-physics", first: "Химия", second: "Физика", icon: FlaskConical },
];

type SavedPlan = {
  grade: string;
  combinationId: string;
};

export default function UBTPage() {
  const [grade, setGrade] = useState("11");
  const [combinationId, setCombinationId] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem("treeland-ubt-plan");

    if (data) {
      try {
        const plan: SavedPlan = JSON.parse(data);
        setGrade(plan.grade);
        setCombinationId(plan.combinationId);
      } catch {
        localStorage.removeItem("treeland-ubt-plan");
      }
    }
  }, []);

  const selectedCombination = combinations.find(
    (item) => item.id === combinationId
  );

  function savePlan() {
    if (!combinationId) return;

    const plan: SavedPlan = {
      grade,
      combinationId,
    };

    localStorage.setItem("treeland-ubt-plan", JSON.stringify(plan));
    setSaved(true);
  }

  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">

        {/* HEADER */}
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-2xl bg-blue-500/15 p-3 text-blue-400">
            <GraduationCap size={30} />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-widest text-blue-400">
              TREELAND STUDY
            </p>
            <h1 className="text-2xl font-bold sm:text-3xl">
              ҰБТ орталығы
            </h1>
          </div>
        </div>

        {/* HERO */}
        <section className="mb-8 overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 via-indigo-600/10 to-transparent p-6 sm:p-9">
          <div className="max-w-2xl">
            <span className="mb-4 inline-flex rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 text-xs font-semibold text-blue-300">
              9–11 СЫНЫП ОҚУШЫЛАРЫНА
            </span>

            <h2 className="text-3xl font-black leading-tight sm:text-5xl">
              Болашағыңа
              <span className="block text-blue-400">бүгін дайындал!</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              ҰБТ пәндерін оқы, тақырыптарды меңгер, сынақ тесттерін орында
              және өз нәтижеңді бақыла.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-2xl font-bold">120</p>
                <p className="text-xs text-slate-400">Тапсырма</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-2xl font-bold">140</p>
                <p className="text-xs text-slate-400">Ең жоғары балл</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-2xl font-bold">240</p>
                <p className="text-xs text-slate-400">Минут</p>
              </div>
            </div>
          </div>
        </section>

        {/* PLAN */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <Target className="text-blue-400" />
            <div>
              <h2 className="text-xl font-bold">Дайындық жоспарың</h2>
              <p className="text-sm text-slate-400">
                Сыныбың мен бейіндік пәндеріңді таңда
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-slate-300">
            Қай сыныпта оқисың?
          </label>

          <div className="mb-6 grid grid-cols-3 gap-3">
            {["9", "10", "11"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setGrade(item);
                  setSaved(false);
                }}
                className={`rounded-xl border p-4 font-bold transition ${
                  grade === item
                    ? "border-blue-400 bg-blue-500/20 text-blue-300"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                }`}
              >
                {item}-сынып
              </button>
            ))}
          </div>

          {/* COMPULSORY SUBJECTS */}
          <div className="mb-3">
            <h3 className="font-semibold">Міндетті пәндер</h3>
            <p className="text-xs text-slate-400">
              Барлық талапкер тапсыратын пәндер
            </p>
          </div>

          <div className="mb-7 grid gap-3 sm:grid-cols-3">
            {compulsorySubjects.map((subject) => {
              const Icon = subject.icon;

              return (
                <Link
                  key={subject.name}
                  href={`/ubt/subject/${
                    allSubjects.find((s) => s.name === subject.name)?.slug
                  }`}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-blue-400/50 hover:bg-blue-500/10"
                >
                  <Icon className="mb-3 text-blue-400" size={23} />
                  <p className="font-semibold">{subject.name}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {subject.tasks} тапсырма
                  </p>
                </Link>
              );
            })}
          </div>

          {/* PROFILE COMBINATIONS */}
          <div className="mb-3">
            <h3 className="font-semibold">Бейіндік пәндер жұбы</h3>
            <p className="text-xs text-slate-400">
              Болашақ мамандығыңа сәйкес бір жұпты таңда
            </p>
          </div>

          <div className="mb-7 grid gap-3 sm:grid-cols-2">
            {combinations.map((item) => {
              const Icon = item.icon;
              const active = combinationId === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCombinationId(item.id);
                    setSaved(false);
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                    active
                      ? "border-blue-400 bg-blue-500/15"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                  }`}
                >
                  <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                    <Icon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.first}</p>
                    <p className="text-sm text-slate-400">
                      + {item.second}
                    </p>
                  </div>

                  {active && (
                    <CheckCircle2 className="shrink-0 text-blue-400" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedCombination && (
            <div className="mb-5 rounded-xl border border-blue-400/20 bg-blue-500/10 p-4">
              <p className="text-sm text-slate-300">Таңдаған пәндерің:</p>
              <p className="mt-1 font-bold text-blue-300">
                {selectedCombination.first} + {selectedCombination.second}
              </p>
            </div>
          )}

          <button
            onClick={savePlan}
            disabled={!combinationId}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Таңдауды сақтау
            <ChevronRight size={20} />
          </button>

          {saved && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
              <CheckCircle2 size={20} />
              Дайындық жоспары осы құрылғыда сақталды!
            </div>
          )}
        </section>

        {/* ALL SUBJECTS */}
        <section className="mb-8">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Барлық ҰБТ пәндері</h2>
            <p className="mt-1 text-sm text-slate-400">
              Пәнді таңдап, жеке дайындық бетіне өт.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {allSubjects.map((subject) => (
              <Link
                key={subject.slug}
                href={`/ubt/subject/${subject.slug}`}
                className="group rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-blue-400/50 hover:bg-blue-500/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{subject.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {subject.type}
                    </p>
                  </div>

                  <BookOpen
                    size={20}
                    className="shrink-0 text-blue-400 transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <BookOpen className="mb-3 text-blue-400" size={25} />
            <h3 className="font-bold">Тақырыптарды оқу</h3>
            <p className="mt-2 text-sm text-slate-400">
              Әр пәнді тақырыптарға бөліп меңгер.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Calculator className="mb-3 text-blue-400" size={25} />
            <h3 className="font-bold">Тест тапсырмалары</h3>
            <p className="mt-2 text-sm text-slate-400">
              Біліміңді тапсырмалар арқылы тексер.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Clock3 className="mb-3 text-blue-400" size={25} />
            <h3 className="font-bold">Байқау тесті</h3>
            <p className="mt-2 text-sm text-slate-400">
              Сынақ тестіне уақытпен дайындал.
            </p>
          </div>
        </section>

        <p className="mt-8 text-center text-xs text-slate-500">
          Treeland Study · Білім арқылы биікке!
        </p>
      </div>
    </main>
  );
}
