
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Calculator,
  Languages,
  Atom,
  Trophy,
  Home,
  User,
  Settings,
  Menu,
  ChevronRight,
  Star,
  GraduationCap,
  Clock,
  Sparkles,
  BookText,
  Globe,
  Microscope,
  Laptop,
  History,
  Map,
  Beaker,
  Shapes,
  CheckCircle2,
  Play,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Subject = {
  name: string;
  detail: string;
  icon: any;
  color: string;
  lessons: number;
};

type LessonResult = {
  subject?: string;
  lesson?: string;
  title?: string;
  name?: string;
  grade?: string | number;
  score?: number;
  points?: number;
  date?: string;
  completedAt?: string;
};

const primarySubjects: Subject[] = [
  {
    name: "Әліппе",
    detail: "Әріптер мен оқуды үйрену",
    icon: BookText,
    color: "bg-orange-100 text-orange-600",
    lessons: 20,
  },
  {
    name: "Ағылшын тілі",
    detail: "English for beginners",
    icon: Languages,
    color: "bg-purple-100 text-purple-600",
    lessons: 20,
  },
  {
    name: "Математика",
    detail: "Сандар мен есептер",
    icon: Calculator,
    color: "bg-blue-100 text-blue-600",
    lessons: 24,
  },
];

const elementarySubjects: Subject[] = [
  {
    name: "Қазақ тілі",
    detail: "Оқу және жазу",
    icon: BookOpen,
    color: "bg-orange-100 text-orange-600",
    lessons: 20,
  },
  {
    name: "Ағылшын тілі",
    detail: "English for kids",
    icon: Languages,
    color: "bg-purple-100 text-purple-600",
    lessons: 20,
  },
  {
    name: "Математика",
    detail: "Сандар мен есептер",
    icon: Calculator,
    color: "bg-blue-100 text-blue-600",
    lessons: 24,
  },
];

const middleSubjects: Subject[] = [
  {
    name: "Қазақ тілі",
    detail: "Грамматика және тіл дамыту",
    icon: BookOpen,
    color: "bg-orange-100 text-orange-600",
    lessons: 24,
  },
  {
    name: "Қазақ әдебиеті",
    detail: "Шығармалар мен әдебиет",
    icon: BookText,
    color: "bg-pink-100 text-pink-600",
    lessons: 20,
  },
  {
    name: "Ағылшын тілі",
    detail: "English language",
    icon: Languages,
    color: "bg-purple-100 text-purple-600",
    lessons: 24,
  },
  {
    name: "Математика",
    detail: "Есептер және формулалар",
    icon: Calculator,
    color: "bg-blue-100 text-blue-600",
    lessons: 24,
  },
  {
    name: "Қазақстан тарихы",
    detail: "Қазақстанның өткені",
    icon: History,
    color: "bg-red-100 text-red-600",
    lessons: 18,
  },
  {
    name: "Дүниежүзі тарихы",
    detail: "Әлем тарихы",
    icon: Globe,
    color: "bg-amber-100 text-amber-600",
    lessons: 18,
  },
  {
    name: "География",
    detail: "Жер және табиғат",
    icon: Map,
    color: "bg-green-100 text-green-600",
    lessons: 18,
  },
  {
    name: "Биология",
    detail: "Тірі ағзалар әлемі",
    icon: Microscope,
    color: "bg-emerald-100 text-emerald-600",
    lessons: 18,
  },
  {
    name: "Информатика",
    detail: "Компьютер және технология",
    icon: Laptop,
    color: "bg-cyan-100 text-cyan-600",
    lessons: 18,
  },
];

const advancedSubjects: Subject[] = [
  {
    name: "Алгебра",
    detail: "Теңдеулер және функциялар",
    icon: Calculator,
    color: "bg-blue-100 text-blue-600",
    lessons: 24,
  },
  {
    name: "Геометрия",
    detail: "Фигуралар және өлшемдер",
    icon: Shapes,
    color: "bg-indigo-100 text-indigo-600",
    lessons: 20,
  },
  {
    name: "Физика",
    detail: "Қозғалыс және энергия",
    icon: Atom,
    color: "bg-violet-100 text-violet-600",
    lessons: 20,
  },
  {
    name: "Химия",
    detail: "Заттар және реакциялар",
    icon: Beaker,
    color: "bg-teal-100 text-teal-600",
    lessons: 20,
  },
];

function getSubjects(grade: number): Subject[] {
  if (grade === 1) return primarySubjects;
  if (grade >= 2 && grade <= 4) return elementarySubjects;

  if (grade >= 7) {
    return [...middleSubjects, ...advancedSubjects];
  }

  return middleSubjects;
}

export default function HomePage() {
  const router = useRouter();

  const [grade, setGrade] = useState("1");
  const [menuOpen, setMenuOpen] = useState(false);
  const [studentName, setStudentName] = useState("Оқушы");
  const [totalPoints, setTotalPoints] = useState(0);
  const [completedLessons, setCompletedLessons] = useState(0);
  const [recentLessons, setRecentLessons] = useState<LessonResult[]>([]);

  useEffect(() => {
    async function loadStudent() {
      const { data } = await supabase.auth.getUser();

      if (data.user) {
        setStudentName(
          data.user.user_metadata?.full_name ||
            data.user.user_metadata?.name ||
            "Оқушы"
        );

        const { data: profile } = await supabase
          .from("student_profiles")
          .select("grade")
          .eq("id", data.user.id)
          .maybeSingle();

        const savedGrade =
          profile?.grade ?? data.user.user_metadata?.grade;

        if (
          savedGrade &&
          Number(savedGrade) >= 1 &&
          Number(savedGrade) <= 11
        ) {
          setGrade(String(savedGrade));
        }
      }

      try {
        const saved = localStorage.getItem("treeland-study-results");

        if (saved) {
          const results: LessonResult[] = JSON.parse(saved);

          if (Array.isArray(results)) {
            const validResults = results.filter(
              (item) => item && typeof item === "object"
            );

            setTotalPoints(
              validResults.reduce(
                (sum, item) =>
                  sum + (Number(item.score ?? item.points) || 0),
                0
              )
            );

            setCompletedLessons(validResults.length);
            setRecentLessons(validResults.slice(-3).reverse());
          }
        }
      } catch {
        setTotalPoints(0);
        setCompletedLessons(0);
        setRecentLessons([]);
      }
    }

    loadStudent();
  }, []);

  const selectedSubjects = getSubjects(Number(grade));

  return (
    <div className="min-h-screen bg-[#f6f8fc] text-slate-800">
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-100 bg-white p-6 transition-transform lg:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-12 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-600 text-white">
            <GraduationCap size={25} />
          </div>

          <div>
            <h1 className="text-xl font-black tracking-tight">TREELAND</h1>
            <p className="text-xs font-bold tracking-widest text-blue-600">
              STUDY
            </p>
          </div>
        </div>

        <p className="mb-4 text-xs font-bold text-slate-400">
          НЕГІЗГІ МӘЗІР
        </p>

        <nav className="space-y-2">
          <button
            onClick={() => router.push("/")}
            className="flex w-full items-center gap-3 rounded-xl bg-blue-600 p-3 text-sm font-semibold text-white shadow-lg shadow-blue-100"
          >
            <Home size={19} />
            Басты бет
          </button>

          <button
            onClick={() => router.push("/lessons")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            <BookOpen size={19} />
            Менің сабақтарым
          </button>

          <button
            onClick={() => router.push("/personal-learning")}
            className="flex w-full items-center gap-3 rounded-xl bg-purple-50 p-3 text-sm font-bold text-purple-700 transition hover:bg-purple-100"
          >
            <Sparkles size={19} />
            Персоналды оқыту
          </button>

          <button
            onClick={() => router.push("/ubt")}
            className="flex w-full items-center gap-3 rounded-xl bg-blue-50 p-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
          >
            <GraduationCap size={19} />
            ҰБТ дайындығы
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            <Trophy size={19} />
            Жетістіктер
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            <User size={19} />
            Менің профилім
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"
          >
            <Settings size={19} />
            Баптаулар
          </button>
        </nav>

        <div className="absolute bottom-7 left-6 right-6 rounded-2xl bg-blue-50 p-4">
          <Star className="mb-2 text-yellow-500" size={22} />
          <p className="text-sm font-bold">Күн сайын оқы!</p>
          <p className="mt-1 text-xs text-slate-500">
            Білім — ең үлкен байлық.
          </p>
        </div>
      </aside>

      {menuOpen && (
        <button
          aria-label="Мәзірді жабу"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-20 bg-black/30 lg:hidden"
        />
      )}

      <main className="max-w-[1600px] p-5 md:p-9 lg:ml-64">
        <header className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-xl bg-white p-2 lg:hidden"
            >
              <Menu />
            </button>

            <div>
              <p className="text-sm text-slate-400">
                Қош келдің, {studentName}!
              </p>
              <h2 className="text-2xl font-black md:text-3xl">
                Білім әлемі 👋
              </h2>
            </div>
          </div>

          <button
            onClick={() => router.push("/profile")}
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2 transition hover:border-blue-300"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 font-black text-blue-600">
              {studentName.charAt(0).toUpperCase()}
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-bold">{studentName}</p>
              <p className="text-xs text-slate-400">Treeland Student</p>
            </div>

            <ChevronRight size={16} className="text-slate-400" />
          </button>
        </header>

        <section className="relative mb-9 overflow-hidden rounded-[28px] bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white md:p-10">
          <div className="relative z-10 max-w-xl">
            <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-bold">
              TREELAND STUDY
            </span>

            <h2 className="mt-6 text-3xl font-black leading-tight md:text-4xl">
              Бүгін жаңа нәрсе үйренуге дайынсың ба?
            </h2>

            <p className="mt-3 text-blue-100">
              Әр сабақ — жаңа жетістік. Оқуды бүгіннен баста!
            </p>

            <button
              onClick={() =>
                document
                  .getElementById("subjects")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="mt-7 rounded-xl bg-white px-6 py-3 font-bold text-blue-700 hover:bg-blue-50"
            >
              Сабақтарды көру <ChevronRight className="inline" size={18} />
            </button>
          </div>

          <GraduationCap
            className="absolute -bottom-12 -right-5 text-white/10"
            size={250}
          />
        </section>

        {/* Персоналды оқыту */}
        <button
          onClick={() => router.push("/personal-learning")}
          className="mb-5 flex w-full flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-purple-100 bg-gradient-to-r from-purple-50 to-blue-50 p-6 text-left transition hover:-translate-y-1 hover:shadow-lg sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-center gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-purple-600 text-white shadow-lg shadow-purple-200">
              <Sparkles size={32} />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600">
                Жеке оқу жүйесі
              </span>
              <h3 className="mt-1 text-xl font-black sm:text-2xl">
                Персоналды оқыту
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Өзіңнің деңгейіңе сай жеке тапсырмалар мен оқу жоспары.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-bold text-white transition hover:bg-purple-700">
            Бастау <ChevronRight size={19} />
          </div>
        </button>

        {/* ҰБТ дайындығы */}
        <button
          onClick={() => router.push("/ubt")}
          className="mb-9 flex w-full flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-6 text-left transition hover:-translate-y-1 hover:shadow-lg sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-center gap-5">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <GraduationCap size={32} />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                9–11 СЫНЫП ОҚУШЫЛАРЫНА
              </span>
              <h3 className="mt-1 text-xl font-black sm:text-2xl">
                ҰБТ-ға дайындық
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Пәндерді таңда, тест тапсыр және өз нәтижеңді жақсарт!
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700">
            Дайындықты бастау
            <ChevronRight size={19} />
          </div>
        </button>

        {/* Оқу статистикасы */}
        <section className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-3">
          {[
            {
              icon: BookOpen,
              number: String(completedLessons),
              label: "Орындалған сабақ",
              style: "text-blue-600 bg-blue-50",
            },
            {
              icon: Trophy,
              number: String(totalPoints),
              label: "Жиналған ұпай",
              style: "text-orange-600 bg-orange-50",
            },
            {
              icon: Clock,
              number: "—",
              label: "Оқу уақыты",
              style: "text-green-600 bg-green-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-100 bg-white p-5"
              >
                <div
                  className={`grid h-10 w-10 place-items-center rounded-xl ${item.style}`}
                >
                  <Icon size={21} />
                </div>

                <p className="mt-4 text-2xl font-black">{item.number}</p>
                <p className="mt-1 text-xs text-slate-400">{item.label}</p>
              </div>
            );
          })}
        </section>

        {/* Менің сабақтарым */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black">Менің сабақтарым</h3>
              <p className="mt-1 text-sm text-slate-400">
                Соңғы орындаған сабақтарың
              </p>
            </div>

            <button
              onClick={() => router.push("/lessons")}
              className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-800"
            >
              Барлығы <ChevronRight size={17} />
            </button>
          </div>

          {recentLessons.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {recentLessons.map((lesson, index) => {
                const title =
                  lesson.lesson ||
                  lesson.title ||
                  lesson.name ||
                  "Орындалған сабақ";

                const subject = lesson.subject || "Оқу сабағы";
                const score = Number(lesson.score ?? lesson.points) || 0;

                return (
                  <div
                    key={`${title}-${index}`}
                    className="rounded-2xl border border-slate-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                        <BookOpen size={22} />
                      </div>

                      <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                        <CheckCircle2 size={14} />
                        Орындалды
                      </span>
                    </div>

                    <p className="mt-4 text-xs font-bold text-blue-600">
                      {subject}
                    </p>

                    <h4 className="mt-1 font-black">{title}</h4>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-sm text-slate-400">
                        Нәтиже
                      </span>
                      <span className="font-black text-orange-600">
                        {score} ұпай
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-9 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                <BookOpen size={27} />
              </div>

              <h4 className="mt-4 font-black">
                Әзірге сабақ орындалмаған
              </h4>

              <p className="mt-2 text-sm text-slate-400">
                Бірінші сабағыңды бастап, өз жетістігіңді осында көр!
              </p>

              <button
                onClick={() => router.push("/lessons")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <Play size={16} />
                Сабақты бастау
              </button>
            </div>
          )}
        </section>

        {/* Сынып таңдау */}
        <section className="mb-10">
          <h3 className="mb-2 text-xl font-black">Сыныбыңды таңда</h3>
          <p className="mb-5 text-sm text-slate-400">
            Өзің оқитын сыныпты таңда
          </p>

          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 11 }, (_, i) => String(i + 1)).map(
              (g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`rounded-xl px-5 py-3 font-bold transition ${
                    grade === g
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                      : "border border-slate-100 bg-white text-slate-500 hover:border-blue-300"
                  }`}
                >
                  {g}-сынып
                </button>
              )
            )}
          </div>
        </section>

        {/* Оқу пәндері */}
        <section id="subjects" className="scroll-mt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-black">Оқу пәндері</h3>
              <p className="mt-1 text-sm text-slate-400">
                {grade}-сынып бағдарламасы бойынша пәндер
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600">
              {selectedSubjects.length} пән
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {selectedSubjects.map((subject) => {
              const Icon = subject.icon;

              return (
                <button
                  key={subject.name}
                  onClick={() =>
                    router.push(
                      `/lessons?subject=${encodeURIComponent(subject.name)}&grade=${grade}`
                    )
                  }
                  className="group rounded-2xl border border-slate-100 bg-white p-6 text-left transition-all hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`grid h-14 w-14 place-items-center rounded-2xl ${subject.color}`}
                    >
                      <Icon size={27} />
                    </div>

                    <span className="rounded-lg bg-slate-50 p-2 text-slate-400 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                      <ChevronRight size={19} />
                    </span>
                  </div>

                  <h4 className="mt-5 text-lg font-black">
                    {subject.name}
                  </h4>

                  <p className="mt-1 text-sm text-slate-400">
                    {subject.detail}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-400">
                      {subject.lessons} сабақ
                    </span>

                    <span className="text-xs font-bold text-blue-600">
                      Оқуды бастау
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="py-10 text-center text-xs text-slate-400">
          © 2026 Treeland Study. Білім — болашақтың кілті.
        </footer>
      </main>
    </div>
  );
}
