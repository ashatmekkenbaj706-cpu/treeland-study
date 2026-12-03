"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Lightbulb,
  Lock,
} from "lucide-react";

const subjects: Record<
  string,
  { name: string; description: string; topics: string[] }
> = {
  "kazakhstan-history": {
    name: "Қазақстан тарихы",
    description: "Қазақстан тарихындағы маңызды оқиғалар мен кезеңдерді меңгер.",
    topics: ["Ежелгі Қазақстан", "Орта ғасырлардағы Қазақстан", "Қазақ хандығы", "Қазақстанның Ресей империясы құрамына кіруі", "Тәуелсіз Қазақстан"],
  },
  "reading-literacy": {
    name: "Оқу сауаттылығы",
    description: "Мәтінді түсіну, талдау және дұрыс қорытынды жасау дағдыларын дамыт.",
    topics: ["Мәтіннің негізгі ойы", "Ақпаратты анықтау", "Автор көзқарасы", "Мәтін бойынша қорытынды", "Логикалық байланыстар"],
  },
  "math-literacy": {
    name: "Математикалық сауаттылық",
    description: "Күнделікті өмірдегі математикалық есептерді шешуді үйрен.",
    topics: ["Пайыздар", "Пропорция", "Графиктер мен диаграммалар", "Логикалық есептер", "Геометриялық есептер"],
  },
  mathematics: {
    name: "Математика",
    description: "Математикалық заңдылықтарды түсініп, күрделі есептерді шеш.",
    topics: ["Теңдеулер", "Теңсіздіктер", "Функциялар", "Тригонометрия", "Туынды және интеграл"],
  },
  physics: {
    name: "Физика",
    description: "Физикалық заңдар мен формулаларды есептер арқылы меңгер.",
    topics: ["Механика", "Молекулалық физика", "Электр және магнетизм", "Оптика", "Атомдық физика"],
  },
  informatics: {
    name: "Информатика",
    description: "Алгоритмдер, ақпарат және компьютерлік технологияларды үйрен.",
    topics: ["Ақпаратты кодтау", "Санау жүйелері", "Алгоритмдер", "Бағдарламалау", "Деректер базасы"],
  },
  biology: {
    name: "Биология",
    description: "Тірі ағзалардың құрылысы мен тіршілік әрекеттерін зертте.",
    topics: ["Жасуша биологиясы", "Генетика", "Адам анатомиясы", "Өсімдіктер биологиясы", "Экология"],
  },
  chemistry: {
    name: "Химия",
    description: "Заттардың құрамы, қасиеттері және химиялық реакцияларды меңгер.",
    topics: ["Атом құрылысы", "Химиялық байланыс", "Периодтық заң", "Ерітінділер", "Органикалық химия"],
  },
  geography: {
    name: "География",
    description: "Жер табиғатын, халықты және әлемдік шаруашылықты зертте.",
    topics: ["Картография", "Литосфера", "Атмосфера", "Дүниежүзі халқы", "Қазақстан географиясы"],
  },
  "world-history": {
    name: "Дүниежүзі тарихы",
    description: "Әлем халықтарының тарихи дамуы мен маңызды оқиғаларын меңгер.",
    topics: ["Ежелгі өркениеттер", "Орта ғасырлар", "Ұлы географиялық ашулар", "Индустриялық қоғам", "Қазіргі заман тарихы"],
  },
  law: {
    name: "Құқық негіздері",
    description: "Құқықтық жүйе, заңдар және азаматтардың құқықтарын үйрен.",
    topics: ["Мемлекет және құқық", "Конституциялық құқық", "Азаматтық құқық", "Қылмыстық құқық", "Еңбек құқығы"],
  },
  "kazakh-language": {
    name: "Қазақ тілі",
    description: "Қазақ тілінің грамматикасы мен тілдік нормаларын меңгер.",
    topics: ["Фонетика", "Лексика", "Морфология", "Синтаксис", "Пунктуация"],
  },
  "kazakh-literature": {
    name: "Қазақ әдебиеті",
    description: "Қазақ әдебиетінің шығармалары мен авторларын зертте.",
    topics: ["Ауыз әдебиеті", "Ежелгі әдебиет", "XIX ғасыр әдебиеті", "XX ғасыр әдебиеті", "Қазіргі әдебиет"],
  },
  "russian-language": {
    name: "Орыс тілі",
    description: "Орыс тілінің грамматикасы мен тілдік дағдыларын дамыт.",
    topics: ["Фонетика", "Лексика", "Морфология", "Синтаксис", "Орфография"],
  },
  "russian-literature": {
    name: "Орыс әдебиеті",
    description: "Орыс әдебиетінің негізгі шығармалары мен бағыттарын зертте.",
    topics: ["Ежелгі орыс әдебиеті", "XVIII ғасыр әдебиеті", "XIX ғасыр әдебиеті", "XX ғасыр әдебиеті", "Қазіргі әдебиет"],
  },
  "foreign-language": {
    name: "Шетел тілі",
    description: "Шетел тіліндегі мәтіндерді түсіну және тілдік біліміңді дамыту.",
    topics: ["Vocabulary", "Grammar", "Reading", "Use of English", "Communication"],
  },
};

function UBTSubjectPageContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const subject = subjects[slug];

  if (!subject) {
    return (
      <main className="min-h-screen bg-[#080d19] p-8 text-white">
        <h1 className="text-2xl font-bold">Пән табылмады</h1>
        <Link href="/ubt" className="mt-4 inline-block text-blue-400">
          ҰБТ орталығына қайту
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d19] text-white">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link
          href="/ubt"
          className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          ҰБТ орталығына қайту
        </Link>

        <section className="rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-600/20 to-indigo-600/5 p-6 sm:p-9">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
            <GraduationCap size={30} />
          </div>

          <p className="text-sm font-semibold tracking-widest text-blue-400">
            TREELAND STUDY · ҰБТ
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl">
            {subject.name}
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            {subject.description}
          </p>
        </section>

        <section className="mt-8">
          <div className="mb-5">
            <h2 className="text-2xl font-bold">Оқу бағдарламасы</h2>
            <p className="mt-1 text-sm text-slate-400">
              Тақырыптарды ретімен меңгер
            </p>
          </div>

          <div className="space-y-3">
            {subject.topics.map((topic, index) => (
              <div
                key={topic}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 font-bold text-blue-400">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{topic}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Теория және практикалық тапсырмалар
                  </p>
                </div>

                <Lock size={18} className="shrink-0 text-slate-600" />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <BookOpen className="mb-3 text-blue-400" size={25} />
            <h3 className="font-bold">Теория</h3>
            <p className="mt-2 text-sm text-slate-400">
              Тақырыптарды түсінікті тілмен оқу.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <Lightbulb className="mb-3 text-yellow-400" size={25} />
            <h3 className="font-bold">Шешу жолдары</h3>
            <p className="mt-2 text-sm text-slate-400">
              Есептер мен тапсырмаларды кезең-кезеңімен түсіну.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <ClipboardList className="mb-3 text-blue-400" size={25} />
            <h3 className="font-bold">Тест</h3>
            <p className="mt-2 text-sm text-slate-400">
              Біліміңді тақырыптық тест арқылы тексеру.
            </p>
          </div>
        </section>

        <div className="mt-8 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 shrink-0 text-blue-400" />
            <div>
              <h3 className="font-bold">Келесі кезең</h3>
              <p className="mt-1 text-sm leading-6 text-slate-300">
                Бұл — пәннің бастапқы құрылымы. Келесіде әр тақырыпқа нақты
                оқу материалы, шығарылған мысалдар және тексерілген ҰБТ
                форматындағы тесттер қосамыз.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function UBTSubjectPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080d19] p-8 text-white">
          <div className="mx-auto max-w-5xl">
            <p className="animate-pulse text-slate-400">
              Пән жүктелуде...
            </p>
          </div>
        </main>
      }
    >
      <UBTSubjectPageContent />
    </Suspense>
  );
}