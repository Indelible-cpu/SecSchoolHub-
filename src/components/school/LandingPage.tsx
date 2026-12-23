import React from 'react';
import {
  Award,
  Banknote,
  BookOpen,
  GraduationCap,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  ArrowRight,
  ClipboardCheck,
  ShieldCheck as Shield,
  Clock3,
} from 'lucide-react';

interface LandingPageProps {
  onNavigateToLogin: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const PLATFORM_MODULES = [
  { id: 'students', label: 'Students', icon: Users, desc: 'Enrolment & Profiles' },
  { id: 'staff', label: 'Staff', icon: GraduationCap, desc: 'Teachers & Timebook' },
  { id: 'grading', label: 'Grading', icon: Award, desc: 'CA & Exam Marksheets' },
  { id: 'fees', label: 'Fees', icon: Banknote, desc: 'Ledgers & Invoicing' },
  { id: 'library', label: 'Library', icon: BookOpen, desc: 'Circulation & E-Books' },
  { id: 'administration', label: 'Administration', icon: ShieldCheck, desc: 'Security & Oversight' },
] as const;

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateToLogin,
  theme,
  onToggleTheme,
}) => {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#F7F8FA] dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Top Header */}
      <header className="sticky top-0 z-20 h-16 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#161B22]/90 shrink-0 backdrop-blur-md">
        <div className="w-full max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/brand-logo.png"
              alt="SecSchoolHub logo"
              className="h-8 w-8 object-contain rounded-full border border-sky-400/30 shadow-xs"
            />
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              SecSchool<span className="text-sky-500 dark:text-sky-400">Hub</span>
            </span>
          </div>

          {/* Top-Right Corner Actions: Theme Toggle & Single Sign In Button */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNavigateToLogin}
              className="min-h-[38px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shadow-xs"
            >
              <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              <span>Sign In</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Page Content Area */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 flex flex-col items-center gap-10 md:gap-14 py-12 sm:py-16">
        {/* Hero Section */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12] text-balance">
            Manage your school in one place.
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto text-balance">
            One platform for student records, exam results, school finances, library management and administration.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button type="button" onClick={onNavigateToLogin} className="min-h-12 px-6 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer shadow-sm">
            Explore the platform <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <a href="https://indelibletechmw.web.app/contact?subject=SecSchoolHub" target="_blank" rel="noopener noreferrer" className="min-h-12 px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B22] text-slate-800 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            Request a Guided Demo <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Six Platform Modules Strip */}
        <div className="w-full max-w-4xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5">
            {PLATFORM_MODULES.map((item) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#161B22] border border-slate-200/90 dark:border-slate-800 shadow-xs hover:border-sky-300 dark:hover:border-sky-700/60 transition-colors"
                >
                  <div className="h-9 w-9 rounded-xl bg-sky-50 dark:bg-sky-950/50 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-2">
                    <IconComponent className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 hidden sm:block">
                    {item.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <section className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-14 sm:pb-20 space-y-10">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">A closer look</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Everything your school needs, connected.</h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">Bring everyday school operations into one secure workspace, with access shaped around each person's responsibilities.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4"><Users className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">Student records & attendance</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Keep student profiles, attendance, class lists and learner information organised.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-4"><ClipboardCheck className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">CA, examinations & reports</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Record continuous assessment and exam marks, track performance and prepare report cards.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-4"><Banknote className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">Fees & bursar records</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Manage fee invoices, payment records, balances and financial reports in Malawi Kwacha.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center mb-4"><BookOpen className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">Physical & online library</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Catalogue books, manage loans and reservations, and provide digital reading resources.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 flex items-center justify-center mb-4"><Clock3 className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">Staff timebook</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Support staff attendance with school-location checks, time logs and administrative review.</p>
          </article>
          <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B22] p-5 sm:p-6 shadow-xs">
            <div className="h-10 w-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 flex items-center justify-center mb-4"><Shield className="w-5 h-5" aria-hidden="true" /></div>
            <h3 className="font-bold text-base mb-2">Roles & administration</h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">Give headteachers, teachers, bursars and librarians access to the tools they need.</p>
          </article>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative overflow-hidden rounded-2xl min-h-48 bg-slate-200 dark:bg-slate-800"><img src="/landing/headteacher.jpg" alt="Headteacher using school administration tools" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" /><p className="absolute bottom-4 left-4 text-white font-semibold">School leadership</p></div>
          <div className="relative overflow-hidden rounded-2xl min-h-48 bg-slate-200 dark:bg-slate-800"><img src="/landing/teacher.jpg" alt="Teacher working with learning records" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" /><p className="absolute bottom-4 left-4 text-white font-semibold">Teaching & assessment</p></div>
          <div className="relative overflow-hidden rounded-2xl min-h-48 bg-slate-200 dark:bg-slate-800"><img src="/landing/librarian.jpg" alt="Librarian supporting school library services" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" /><p className="absolute bottom-4 left-4 text-white font-semibold">Library services</p></div>
        </div>

        <div className="rounded-3xl bg-slate-900 dark:bg-slate-800 px-6 py-8 sm:px-10 sm:py-10 text-center text-white space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">See how SecSchoolHub can work for your school.</h2>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">Arrange a guided walkthrough of the school workspace, including student records, grading, fees, library and staff tools.</p>
          <a href="https://indelibletechmw.web.app/contact?subject=SecSchoolHub" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 px-6 py-3 text-sm font-bold transition-colors">Request a Guided Demo <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
          <p className="text-xs text-slate-400">Powered by Indelible Technologies · Innovate. Build. Empower.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#161B22]/70 py-4 px-4 sm:px-8 text-center shrink-0">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          &copy; {new Date().getFullYear()} SecSchoolHub. All rights reserved. &bull; Powered by{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">Indelible Technologies</span>
        </p>
      </footer>
    </div>
  );
};
