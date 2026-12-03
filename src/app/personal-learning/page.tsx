"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Loader2,
  RefreshCw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Task = {
  question: string;
  answer: string;
  hint: string;
};

type Subject = {
  name: string;
  emoji: string;
  description: string;
};

const lowerPrimarySubjects: Subject[] = [
  { name: "Әліппе", emoji: "🔤", description: "Әріптер, буындар және сөздер" },
  { name: "Ағылшын тілі", emoji: "🇬🇧", description: "Ағылшын сөздері мен қарапайым сөйлемдер" },
  { name: "Математика", emoji: "➕", description: "Сандар және қарапайым есептер" },
];

const primarySubjects: Subject[] = [
  { name: "Қазақ тілі", emoji: "📖", description: "Сөздер, сөйлемдер және грамматика" },
  { name: "Ағылшын тілі", emoji: "🇬🇧", description: "Сөздік қор және сөйлемдер" },
  { name: "Математика", emoji: "➗", description: "Есептер және логикалық тапсырмалар" },
];

const secondarySubjects: Subject[] = [
  { name: "Қазақ тілі", emoji: "📖", description: "Грамматика және тілдік талдау" },
  { name: "Қазақ әдебиеті", emoji: "📚", description: "Шығармалар мен әдеби ұғымдар" },
  { name: "Ағылшын тілі", emoji: "🇬🇧", description: "Сөздік қор және грамматика" },
  { name: "Математика", emoji: "➗", description: "Сандар, өрнектер және есептер" },
  { name: "Қазақстан тарихы", emoji: "🏛️", description: "Қазақстан тарихындағы оқиғалар" },
  { name: "Дүниежүзі тарихы", emoji: "🌍", description: "Әлем тарихы" },
  { name: "География", emoji: "🗺️", description: "Жер, табиғат және елдер" },
  { name: "Биология", emoji: "🧬", description: "Тірі ағзалар және табиғат" },
  { name: "Информатика", emoji: "💻", description: "Компьютер және ақпарат" },
  ...(Array.from({ length: 5 }, (_, i) => i + 7).includes(7)
    ? [
        { name: "Алгебра", emoji: "📐", description: "Теңдеулер мен өрнектер" },
        { name: "Геометрия", emoji: "📏", description: "Фигуралар мен өлшемдер" },
        { name: "Физика", emoji: "⚡", description: "Қозғалыс, күш және энергия" },
        { name: "Химия", emoji: "🧪", description: "Заттар мен химиялық ұғымдар" },
      ]
    : []),
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function normalize(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("kk-KZ")
    .replace(/[.,!?;:]/g, "")
    .replace(/\s+/g, " ");
}

function makeMathTasks(grade: number): Task[] {
  return Array.from({ length: 20 }, () => {
    if (grade <= 2) {
      const a = randomInt(1, grade === 1 ? 10 : 30);
      const b = randomInt(1, grade === 1 ? 10 : 30);
      if (Math.random() > 0.5) {
        const max = Math.max(a, b);
        const min = Math.min(a, b);
        return { question: `${max} − ${min} = ?`, answer: String(max - min), hint: "Үлкен саннан кіші санды азайт." };
      }
      return { question: `${a} + ${b} = ?`, answer: String(a + b), hint: "Екі санды қос." };
    }

    if (grade <= 4) {
      const a = randomInt(2, 10);
      const b = randomInt(2, 10);
      if (Math.random() > 0.5) {
        return { question: `${a} × ${b} = ?`, answer: String(a * b), hint: "Көбейту кестесін қолдан." };
      }
      return { question: `${a * b} ÷ ${a} = ?`, answer: String(b), hint: "Бөлінгішті бөлгішке бөл." };
    }

    if (grade <= 6) {
      const a = randomInt(10, 80);
      const b = randomInt(2, 20);
      return Math.random() > 0.5
        ? { question: `${a} + ${b} = ?`, answer: String(a + b), hint: "Қосуды орында." }
        : { question: `${a + b} − ${b} = ?`, answer: String(a), hint: "Азайтуды орында." };
    }

    if (grade <= 9) {
      const a = randomInt(2, 9);
      const x = randomInt(2, 12);
      const b = randomInt(1, 20);
      return { question: `${a}x + ${b} = ${a * x + b}. x = ?`, answer: String(x), hint: "Алдымен бос мүшені азайт, содан кейін коэффициентке бөл." };
    }

    const a = randomInt(1, 5);
    const square = randomInt(1, 12);
    const b = randomInt(1, 20);
    return { question: `${a}x² + ${b} = ${a * square + b}. x² = ?`, answer: String(square), hint: "Алдымен бос мүшені азайт, содан кейін коэффициентке бөл." };
  });
}

const questionBanks: Record<string, string[][]> = {
  "Әліппе": [
    ["А әрпінен басталатын сөздің бір мысалын жаз.", "алма"],
    ["«Ата» сөзінде неше әріп бар?", "3"],
    ["«Ана» сөзінде неше буын бар?", "2"],
    ["«Кітап» сөзінің бірінші әрпі қандай?", "к"],
    ["«Доп» сөзінде неше әріп бар?", "3"],
    ["«Мектеп» сөзінің бірінші буыны қандай?", "мек"],
    ["«Алма» сөзінде неше дауысты әріп бар?", "2"],
    ["«Нан» сөзінде неше әріп бар?", "3"],
    ["«А» әрпі дауысты ма, дауыссыз ба?", "дауысты"],
    ["«Б» әрпі дауысты ма, дауыссыз ба?", "дауыссыз"],
  ],
  "Қазақ тілі": [
    ["Заттың атын білдіретін сөз табы қалай аталады?", "зат есім"],
    ["Заттың қимылын білдіретін сөз табы қалай аталады?", "етістік"],
    ["Заттың сынын білдіретін сөз табы қалай аталады?", "сын есім"],
    ["«Балалар» сөзінің түбірі қандай?", "бала"],
    ["Сөйлемнің бірінші сөзі қалай жазылады?", "бас әріппен"],
    ["Сұраулы сөйлем соңына қандай тыныс белгісі қойылады?", "сұрақ белгісі"],
    ["«Әдемі» сөзі қандай сөз табы?", "сын есім"],
    ["«Жүгірді» сөзі қандай сөз табы?", "етістік"],
    ["«Қала» сөзінің көпше түрін жаз.", "қалалар"],
    ["Қазақ тілінде неше септік бар?", "7"],
    ["Зат есім қандай сұрақтарға жауап береді?", "кім? не?"],
    ["Етістік қандай сұрақтарға жауап береді?", "не істеді? қайтті?"],
  ],
  "Ағылшын тілі": [
    ["«Мысық» сөзінің ағылшынша аудармасын жаз.", "cat"],
    ["«Ит» сөзінің ағылшынша аудармасын жаз.", "dog"],
    ["«Кітап» сөзінің ағылшынша аудармасын жаз.", "book"],
    ["«Су» сөзінің ағылшынша аудармасын жаз.", "water"],
    ["«Алма» сөзінің ағылшынша аудармасын жаз.", "apple"],
    ["«Мектеп» сөзінің ағылшынша аудармасын жаз.", "school"],
    ["«Қызыл» сөзінің ағылшынша аудармасын жаз.", "red"],
    ["«Көк» сөзінің ағылшынша аудармасын жаз.", "blue"],
    ["«Бір» саны ағылшынша қалай жазылады?", "one"],
    ["«Үш» саны ағылшынша қалай жазылады?", "three"],
    ["«Күн» сөзінің ағылшынша аудармасын жаз.", "sun"],
    ["«Үй» сөзінің ағылшынша аудармасын жаз.", "house"],
    ["«Ана» сөзінің ағылшынша аудармасын жаз.", "mother"],
    ["«Әке» сөзінің ағылшынша аудармасын жаз.", "father"],
    ["«Рақмет» ағылшынша қалай айтылады?", "thank you"],
    ["«Сәлем» ағылшынша қалай айтылады?", "hello"],
  ],
  "Қазақ әдебиеті": [
    ["Ауыз әдебиетінің ауызша тараған түріне бір мысал жаз.", "ертегі"],
    ["Өлең жолдарының соңындағы дыбыстардың үндесуі қалай аталады?", "ұйқас"],
    ["Қысқа әрі ғибратты шығарма қалай аталады?", "мысал"],
    ["Оқиғасы қиялға құрылған халық шығармасы қалай аталады?", "ертегі"],
    ["Шығармадағы оқиғаға қатысатын тұлға қалай аталады?", "кейіпкер"],
    ["Шығарманың негізгі ойы қалай аталады?", "тақырып"],
    ["Мақал-мәтелдер ауыз әдебиетіне жата ма?", "иә"],
    ["Абай Құнанбайұлы кім?", "ақын"],
    ["«Қара сөздердің» авторы кім?", "абай"],
    ["Халық ауыз әдебиетінің бір жанрын ата.", "жыр"],
  ],
  "Қазақстан тарихы": [
    ["Қазақстан тәуелсіздігін қай жылы жариялады?", "1991"],
    ["Қазақстан Республикасының астанасы қай қала?", "астана"],
    ["Қазақ хандығының негізін қалаған хандар кімдер?", "керей мен жәнібек"],
    ["Қазақстанның ұлттық валютасы қалай аталады?", "теңге"],
    ["Қазақстан Республикасының мемлекеттік тілі қандай?", "қазақ тілі"],
    ["Қазақстанның тұңғыш ғарышкері кім?", "тоқтар әубәкіров"],
    ["Алтын адам қай қорғаннан табылды?", "есік"],
    ["Қазақстанның мемлекеттік рәміздерінің бірі — ту ма?", "иә"],
    ["Қазақ хандығы құрылған ғасыр?", "15"],
    ["Абай Құнанбайұлы қай ғасырда өмір сүрді?", "19"],
  ],
  "Дүниежүзі тарихы": [
    ["Ежелгі Мысыр өркениеті қай өзеннің бойында дамыды?", "нил"],
    ["Ұлы Қытай қорғаны қай елде орналасқан?", "қытай"],
    ["Ежелгі Олимпиада ойындары қай елде пайда болды?", "грек"],
    ["Рим империясының орталығы болған қала?", "рим"],
    ["Орта ғасырлардан кейінгі тарихи кезең қалай аталады?", "жаңа заман"],
    ["Қайта өрлеу дәуірі алғаш қай елде басталды?", "италия"],
    ["Бірінші дүниежүзілік соғыс қай жылы басталды?", "1914"],
    ["Екінші дүниежүзілік соғыс қай жылы аяқталды?", "1945"],
    ["Ежелгі пирамидаларымен танымал ел?", "мысыр"],
    ["Демократия ұғымы алғаш дамыған ежелгі қала-мемлекет?", "афины"],
  ],
  "География": [
    ["Жердің табиғи серігі қалай аталады?", "ай"],
    ["Әлемдегі ең үлкен мұхит?", "тынық мұхиты"],
    ["Қазақстан қай құрлықта орналасқан?", "еуразия"],
    ["Жер шарында неше мұхит бар?", "5"],
    ["Қазақстанның ең биік нүктесі?", "хан тәңірі"],
    ["Экватор Жерді қандай екі жарты шарға бөледі?", "солтүстік және оңтүстік"],
    ["Картадағы шартты белгілер не үшін қажет?", "нысандарды көрсету үшін"],
    ["Ауа райын зерттейтін ғылым?", "метеорология"],
    ["Әлемдегі ең үлкен материк?", "еуразия"],
    ["Қазақстанның батысындағы теңіз?", "каспий теңізі"],
  ],
  "Биология": [
    ["Өсімдікке жасыл түс беретін пигмент?", "хлорофилл"],
    ["Адамның тыныс алу мүшесі?", "өкпе"],
    ["Адам денесінде қанды айдайтын мүше?", "жүрек"],
    ["Өсімдік суды негізінен қай мүшесімен сіңіреді?", "тамыр"],
    ["Тірі ағзаның ең кіші құрылымдық бірлігі?", "жасуша"],
    ["Күн сәулесінің көмегімен өсімдік қорек түзу үдерісі?", "фотосинтез"],
    ["Адамда неше өкпе бар?", "2"],
    ["Балықтар немен тыныс алады?", "желбезек"],
    ["Сүйектерден құралған жүйе қалай аталады?", "қаңқа"],
    ["Адам ағзасындағы қан айналымын қамтамасыз ететін мүше?", "жүрек"],
  ],
  "Информатика": [
    ["Компьютердің ақпаратты өңдейтін негізгі құрылғысы?", "процессор"],
    ["Ақпаратты экранға шығаратын құрылғы?", "монитор"],
    ["Мәтін енгізуге арналған құрылғы?", "пернетақта"],
    ["Компьютерге меңзерді басқаруға көмектесетін құрылғы?", "тышқан"],
    ["Ақпараттың ең кіші өлшем бірлігі?", "бит"],
    ["1 байтта неше бит бар?", "8"],
    ["Интернеттегі веб-беттерді ашатын бағдарлама?", "браузер"],
    ["Файлдарды ұзақ уақыт сақтайтын құрылғының бір түрі?", "диск"],
    ["Алгоритм дегеніміз не?", "әрекеттер реті"],
    ["Компьютердің негізгі жадтарының бірі?", "жедел жад"],
  ],
  "Алгебра": [
    ["3x = 21 теңдеуінде x нешеге тең?", "7"],
    ["2x + 4 = 14 теңдеуінде x нешеге тең?", "5"],
    ["5² нешеге тең?", "25"],
    ["x + 9 = 17 теңдеуінде x нешеге тең?", "8"],
    ["4x = 36 теңдеуінде x нешеге тең?", "9"],
    ["3² + 4² нешеге тең?", "25"],
    ["-5 + 12 нешеге тең?", "7"],
    ["2(3 + 4) өрнегінің мәні?", "14"],
    ["10x = 70 теңдеуінде x нешеге тең?", "7"],
    ["1/2 бөлшегінің ондық түрі?", "0.5"],
  ],
  "Геометрия": [
    ["Үшбұрыштың ішкі бұрыштарының қосындысы неше градус?", "180"],
    ["Тік бұрыш неше градус?", "90"],
    ["Шаршының неше қабырғасы бар?", "4"],
    ["Тіктөртбұрыштың қарама-қарсы қабырғалары қандай?", "тең"],
    ["Шеңбердің центрінен шетіне дейінгі кесінді?", "радиус"],
    ["Диаметр радиустан неше есе үлкен?", "2"],
    ["Периметр дегеніміз не?", "барлық қабырғалардың қосындысы"],
    ["Төртбұрыштың ішкі бұрыштарының қосындысы неше градус?", "360"],
    ["Қабырғалары тең үшбұрыш қалай аталады?", "теңқабырғалы"],
    ["Ауданды өлшеу бірлігіне бір мысал жаз.", "см2"],
  ],
  "Физика": [
    ["Жылдамдықты табу формуласы қандай?", "s/t"],
    ["Күштің өлшем бірлігі?", "ньютон"],
    ["Уақыттың SI жүйесіндегі өлшем бірлігі?", "секунд"],
    ["Массаның SI жүйесіндегі өлшем бірлігі?", "килограмм"],
    ["Энергияның өлшем бірлігі?", "джоуль"],
    ["Электр тогының өлшем бірлігі?", "ампер"],
    ["Жер денелерді қай бағытта тартады?", "жердің орталығына қарай"],
    ["Тығыздықты табу формуласы қандай?", "m/v"],
    ["Температураны өлшейтін құрал?", "термометр"],
    ["Жарықтың вакуумдағы жылдамдығы шамамен қанша км/с?", "300000"],
  ],
  "Химия": [
    ["Судың химиялық формуласы?", "h2o"],
    ["Оттектің химиялық таңбасы?", "o"],
    ["Көміртектің химиялық таңбасы?", "c"],
    ["Ас тұзының формуласы?", "nacl"],
    ["Заттың ең кіші бөлшектерінің бірі?", "молекула"],
    ["Периодтық жүйені жасаған ғалым?", "менделеев"],
    ["Қышқыл ерітіндісінің pH мәні 7-ден қандай болады?", "төмен"],
    ["Алтынның химиялық таңбасы?", "au"],
    ["Темірдің химиялық таңбасы?", "fe"],
    ["Сутектің химиялық таңбасы?", "h"],
  ],
};

function makeSubjectTasks(subject: string): Task[] {
  const bank = questionBanks[subject] ?? questionBanks["Қазақ тілі"];
  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  return Array.from({ length: 20 }, (_, index) => {
    const item = shuffled[index % shuffled.length];
    return {
      question: item[0],
      answer: item[1],
      hint: "Сұрақты мұқият оқып, қысқа жауап жаз.",
    };
  });
}

function getSubjects(grade: number): Subject[] {
  if (grade === 1) return lowerPrimarySubjects;
  if (grade <= 4) return primarySubjects;
  if (grade <= 6) return secondarySubjects.filter((s) => !["Алгебра", "Геометрия", "Физика", "Химия"].includes(s.name));
  return secondarySubjects;
}

export default function PersonalLearningPage() {
  const router = useRouter();
  const [grade, setGrade] = useState(1);
  const [studentName, setStudentName] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [answers, setAnswers] = useState<string[]>(Array(20).fill(""));
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);

  const subjects = useMemo(() => getSubjects(grade), [grade]);

  useEffect(() => {
    let active = true;

    async function loadStudent() {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        router.replace("/login");
        return;
      }

      const user = authData.user;
      const { data: profile, error: profileError } = await supabase
        .from("student_profiles")
        .select("full_name, grade")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;
      if (profileError) setError("Профильді жүктеу кезінде қате шықты. Бетті жаңартып көр.");

      const metadataGrade = Number(user.user_metadata?.grade);
      const savedGrade = Number(profile?.grade);
      const finalGrade =
        Number.isInteger(savedGrade) && savedGrade >= 1 && savedGrade <= 11
          ? savedGrade
          : Number.isInteger(metadataGrade) && metadataGrade >= 1 && metadataGrade <= 11
            ? metadataGrade
            : 1;

      setGrade(finalGrade);
      setStudentName(profile?.full_name || user.user_metadata?.full_name || "");
      setLoading(false);
    }

    loadStudent();
    return () => { active = false; };
  }, [router]);

  function startLearning(subject: Subject) {
    setSelectedSubject(subject);
    setTasks(subject.name === "Математика" ? makeMathTasks(grade) : makeSubjectTasks(subject.name));
    setAnswers(Array(20).fill(""));
    setStarted(true);
    setFinished(false);
    setCorrectCount(0);
    setEarnedXp(0);
    setError("");
  }

  async function finishLearning() {
    if (tasks.length !== 20 || saving || finished) return;

    const totalCorrect = tasks.reduce((total, task, index) => {
      const submitted = normalize(answers[index] ?? "");
      const accepted = task.answer.split("|").map(normalize);
      return total + (submitted !== "" && accepted.includes(submitted) ? 1 : 0);
    }, 0);

    const xp = totalCorrect * 10;
    setCorrectCount(totalCorrect);
    setEarnedXp(xp);
    setSaving(true);
    setError("");

    const { data: authData } = await supabase.auth.getUser();
    const user = authData.user;
    if (!user) {
      setSaving(false);
      router.replace("/login");
      return;
    }

    const { data: profile, error: readError } = await supabase
      .from("student_profiles")
      .select("xp, completed_tasks")
      .eq("id", user.id)
      .single();

    if (readError || !profile) {
      setError("Нәтижені сақтау мүмкін болмады. Қайта көр.");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("student_profiles")
      .update({
        xp: (profile.xp || 0) + xp,
        completed_tasks: (profile.completed_tasks || 0) + 1,
      })
      .eq("id", user.id);

    if (updateError) {
      setError("Ұпайды сақтау кезінде қате шықты. Қайта көр.");
      setSaving(false);
      return;
    }

    setFinished(true);
    setSaving(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          Профиль жүктелуде...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Басты бетке
        </Link>

        <section className="mb-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-600/30 via-slate-900 to-slate-900 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-400/15 px-3 py-1 text-xs font-semibold text-indigo-200">
                <Sparkles className="h-3.5 w-3.5" />
                TREELAND STUDY
              </div>
              <h1 className="text-2xl font-black sm:text-3xl">Персоналды оқыту</h1>
              <p className="mt-2 text-sm text-slate-300">
                {studentName ? `${studentName}, ` : ""}{grade}-сыныпқа арналған жеке оқу жоспары
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center">
              <BookOpen className="mx-auto mb-1 h-5 w-5 text-indigo-300" />
              <div className="text-2xl font-black">{subjects.length}</div>
              <div className="text-xs text-slate-300">пән</div>
            </div>
          </div>
        </section>

        {!started ? (
          <section className="rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-500/15 p-3 text-indigo-300">
                <CircleHelp className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Пәнді таңда</h2>
                <p className="text-sm text-slate-400">Әр пәнде 20 тапсырма бар. Әр дұрыс жауапқа 10 XP.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {subjects.map((subject) => (
                <button
                  key={subject.name}
                  onClick={() => startLearning(subject)}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-800 p-4 text-left transition hover:border-indigo-400/60 hover:bg-slate-800/80"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl">
                    {subject.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{subject.name}</span>
                    <span className="mt-1 block text-xs text-slate-400">{subject.description}</span>
                  </span>
                  <span className="text-xs font-semibold text-indigo-300">20 сұрақ</span>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-white/10 bg-slate-900 p-5 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{finished ? "Тест нәтижесі" : selectedSubject?.name}</h2>
                <p className="mt-1 text-sm text-slate-400">{grade}-сынып · 20 тапсырма</p>
              </div>
              <div className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-indigo-200">
                {tasks.length} тапсырма
              </div>
            </div>

            {finished ? (
              <div className="py-6 text-center">
                <Trophy className="mx-auto h-14 w-14 text-amber-300" />
                <h3 className="mt-4 text-3xl font-black">{correctCount}/20 дұрыс!</h3>
                <p className="mt-2 text-slate-300">Сен {earnedXp} XP жинадың.</p>
                <p className="mt-1 text-sm text-slate-400">Әр дұрыс жауапқа 10 XP есептелді.</p>
                <button
                  onClick={() => { setStarted(false); setSelectedSubject(null); setFinished(false); }}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-800 px-5 py-3 font-bold transition hover:bg-slate-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Пәндерге қайту
                </button>
                <button
                  onClick={() => selectedSubject && startLearning(selectedSubject)}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-6 py-3 font-bold transition hover:bg-indigo-400"
                >
                  <RefreshCw className="h-4 w-4" />
                  Қайта орындау
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(answers.filter((a) => a.trim() !== "").length / 20) * 100}%` }} />
                </div>
                <p className="mb-4 text-xs text-slate-400">
                  Жауап берілген: {answers.filter((a) => a.trim() !== "").length}/20
                </p>
                <div className="space-y-4">
                  {tasks.map((task, index) => (
                    <div key={`${index}-${task.question}`} className="rounded-2xl border border-white/10 bg-slate-800/70 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{index + 1}-тапсырма</span>
                        <span className="text-xs text-indigo-300">10 XP</span>
                      </div>
                      <p className="mb-3 text-base font-bold sm:text-lg">{task.question}</p>
                      <input
                        type="text"
                        value={answers[index] ?? ""}
                        disabled={saving}
                        onChange={(event) => {
                          const next = [...answers];
                          next[index] = event.target.value;
                          setAnswers(next);
                        }}
                        placeholder="Жауабың"
                        className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400"
                      />
                    </div>
                  ))}
                </div>
                {error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
                <button
                  onClick={finishLearning}
                  disabled={saving || answers.every((a) => a.trim() === "")}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 font-bold transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
                  {saving ? "Нәтиже сақталуда..." : "Тексеру және XP алу"}
                </button>
                <button
                  onClick={() => { setStarted(false); setSelectedSubject(null); setError(""); }}
                  disabled={saving}
                  className="mt-3 w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 transition hover:text-white"
                >
                  Пәндерге қайту
                </button>
              </>
            )}
            {error && finished && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          </section>
        )}
      </div>
    </main>
  );
}
