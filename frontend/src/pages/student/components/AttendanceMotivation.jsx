import { useState, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Flame,
  Trophy,
  Target,
  Sparkles,
  CheckCircle2,
  Lock,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const GOAL_OPTIONS = [90, 95, 98];

const MOTIVATIONAL_MESSAGES = [
  'Great consistency! Keep building your learning routine.',
  'Every day brings a new opportunity to learn.',
  "You're making steady progress toward your attendance goal.",
  "Welcome back! Let's make today productive.",
];

export default function AttendanceMotivation({ records = [], summary }) {
  const prefersReduced = useReducedMotion();
  const [goal, setGoal] = useState(95);
  const [readyClicked, setReadyClicked] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null);

  // Calendar state
  const now = new Date();
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [selectedDateRecord, setSelectedDateRecord] = useState(null);

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => a.date.localeCompare(b.date)),
    [records]
  );

  // Streak calculation (EXCUSED preserves streak without penalizing)
  const streakData = useMemo(() => {
    let current = 0;
    let best = 0;
    let firstAttendedDate = null;
    let fifthDayDate = null;
    let tenthDayDate = null;

    for (const rec of sortedRecords) {
      if (rec.status === 'PRESENT' || rec.status === 'LATE') {
        if (!firstAttendedDate) firstAttendedDate = rec.date;
        current += 1;
        if (current > best) best = current;
        if (best >= 5 && !fifthDayDate) fifthDayDate = rec.date;
        if (best >= 10 && !tenthDayDate) tenthDayDate = rec.date;
      } else if (rec.status === 'ABSENT') {
        current = 0;
      }
      // EXCUSED neither resets nor breaks the streak
    }

    const nextMilestone = current < 5 ? 5 : current < 10 ? 10 : current < 20 ? 20 : 30;
    return { current, best, nextMilestone, firstAttendedDate, fifthDayDate, tenthDayDate };
  }, [sortedRecords]);

  // Achievements computed strictly from real records
  const achievements = useMemo(() => {
    const pct = summary?.pct ?? 0;
    const total = summary?.total ?? 0;
    const hasNoAbsences = sortedRecords.length >= 20 && sortedRecords.every((r) => r.status !== 'ABSENT');
    const latestDate = sortedRecords[sortedRecords.length - 1]?.date || null;

    return [
      {
        id: 'first-step',
        title: 'First Step',
        desc: 'Complete your first recorded school day.',
        earned: Boolean(streakData.firstAttendedDate),
        earnedDate: streakData.firstAttendedDate,
      },
      {
        id: 'five-day',
        title: '5-Day Explorer',
        desc: 'Attend five consecutive school days.',
        earned: streakData.best >= 5,
        earnedDate: streakData.fifthDayDate,
      },
      {
        id: 'ten-day',
        title: '10-Day Champion',
        desc: 'Attend ten consecutive school days.',
        earned: streakData.best >= 10,
        earnedDate: streakData.tenthDayDate,
      },
      {
        id: 'consistency-star',
        title: 'Consistency Star',
        desc: 'Reach 90%+ attendance across recorded school days.',
        earned: total >= 2 && pct >= 90,
        earnedDate: total >= 2 && pct >= 90 ? latestDate : null,
      },
      {
        id: 'monthly-goal',
        title: 'Monthly Achievement',
        desc: `Meet your ${goal}% personal attendance goal (min. 5 recorded days).`,
        earned: total >= 5 && pct >= goal,
        earnedDate: total >= 5 && pct >= goal ? latestDate : null,
      },
      {
        id: 'perfect-month',
        title: 'Perfect Month',
        desc: '20+ recorded days with zero unexcused absences.',
        earned: hasNoAbsences,
        earnedDate: hasNoAbsences ? latestDate : null,
      },
    ];
  }, [summary, sortedRecords, streakData, goal]);

  // Calendar grid generation
  const recordByDate = useMemo(() => {
    const map = {};
    for (const r of records) {
      map[r.date] = r;
    }
    return map;
  }, [records]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayOfWeek = new Date(calYear, calMonth, d).getDay();
      cells.push({
        day: d,
        iso,
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
        record: recordByDate[iso] || null,
      });
    }
    return cells;
  }, [calYear, calMonth, recordByDate]);

  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const goalProgress = Math.min(100, Math.round(((summary?.pct || 0) / goal) * 100));
  const dailyMessage =
    summary?.absent > 0
      ? MOTIVATIONAL_MESSAGES[3]
      : summary?.pct >= goal
      ? MOTIVATIONAL_MESSAGES[0]
      : MOTIVATIONAL_MESSAGES[2];

  return (
    <div className="space-y-6">
      {/* 1. Attendance Motivation Dashboard + 4. Personal Goal + 5. Daily Check-In */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-brand-dark">Your Attendance Journey</h2>
              <p className="text-xs text-brand-dark/65 mt-0.5">
                Every school day is an opportunity to learn, grow, and achieve something new.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-mono uppercase text-brand-dark/50 mr-1">Goal:</span>
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGoal(g)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                    goal === g
                      ? 'bg-brand-accent text-white'
                      : 'bg-surface-tint text-brand-dark/70 hover:text-brand-dark'
                  }`}
                >
                  {g}%
                </button>
              ))}
            </div>
          </div>

          {/* Goal Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-brand-dark">
                <Target className="h-3.5 w-3.5 text-brand-accent" />
                Current: {summary?.pct ?? 0}% · Target Goal: {goal}%
              </span>
              <span className="font-mono text-brand-accent">{goalProgress}% of goal</span>
            </div>
            <div className="h-3 w-full rounded-full bg-surface-tint overflow-hidden">
              <motion.div
                initial={prefersReduced ? false : { width: 0 }}
                animate={{ width: `${goalProgress}%` }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-brand-accent"
              />
            </div>
            <p className="text-xs text-brand-dark/70">{dailyMessage}</p>
          </div>

          {/* 3. Consistency Streak Strip */}
          <div className="rounded-2xl bg-surface-tint p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-blue-sky" />
                <span className="text-sm font-bold text-brand-dark">Your Consistency Streak</span>
              </div>
              <span className="text-[11px] font-mono text-brand-dark/65">
                Current: <strong>{streakData.current}d</strong> · Best: <strong>{streakData.best}d</strong> · Next: {streakData.nextMilestone}d
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {sortedRecords.slice(-10).map((rec) => {
                const Icon =
                  rec.status === 'PRESENT'
                    ? CheckCircle2
                    : rec.status === 'ABSENT'
                    ? XCircle
                    : rec.status === 'LATE'
                    ? Clock
                    : ShieldCheck;
                const color =
                  rec.status === 'PRESENT'
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : rec.status === 'ABSENT'
                    ? 'text-red-700 bg-red-50 border-red-200'
                    : rec.status === 'LATE'
                    ? 'text-amber-700 bg-amber-50 border-amber-200'
                    : 'text-brand-accent bg-accent-soft border-brand-accent/20';

                return (
                  <div
                    key={rec._id}
                    title={`${rec.date}: ${rec.status}`}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-mono ${color}`}
                  >
                    <Icon className="h-3 w-3" />
                    {rec.date.slice(5)}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Interactive Daily Check-In (Motivation Only) */}
        <div className="lg:col-span-4 rounded-[1.5rem] lg:rounded-[1.75rem] bg-surface-obsidian p-6 text-white border border-white/15 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-dark-ui">
              <Sparkles className="h-3 w-3" />
              Daily Check-In
            </div>
            <h3 className="text-xl font-bold tracking-tight">Start Your School Day!</h3>
            <p className="text-xs leading-relaxed text-white/75">
              {readyClicked
                ? 'Every day brings a new opportunity to learn. Have a focused and productive day!'
                : 'Tap below to set your daily learning intention.'}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setReadyClicked(true)}
              disabled={readyClicked}
              className={`w-full rounded-full px-5 py-3 text-xs font-bold transition-all ${
                readyClicked
                  ? 'bg-emerald-500 text-white cursor-default'
                  : 'bg-accent-dark-ui text-brand-dark hover:opacity-90'
              }`}
            >
              {readyClicked ? 'Ready for Today ✓' : "I'm Ready to Learn!"}
            </button>
            <p className="text-[10px] text-white/55 leading-snug">
              For motivation only — official attendance is recorded exclusively by your teachers.
            </p>
          </div>
        </div>
      </div>

      {/* 2 & 8. Attendance Achievements + Celebration */}
      <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-brand-dark flex items-center gap-2">
              <Trophy className="h-4 w-4 text-blue-sky" />
              Attendance Achievements
            </h2>
            <p className="text-xs text-brand-dark/60">
              Earned from your verified attendance records (excused leave never penalizes streaks).
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-brand-accent">
            {achievements.filter((a) => a.earned).length} / {achievements.length} Earned
          </span>
        </div>

        {selectedBadge && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-accent-soft border border-brand-accent/20 p-4 flex items-center justify-between gap-3 text-xs"
          >
            <div>
              <span className="font-bold text-brand-dark">{selectedBadge.title}</span> —{' '}
              <span className="text-brand-dark/80">{selectedBadge.desc}</span>
              {selectedBadge.earnedDate && (
                <span className="ml-2 font-mono text-[11px] text-brand-accent">
                  (Earned {selectedBadge.earnedDate})
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="text-xs font-bold text-brand-accent shrink-0"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {achievements.map((badge) => (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelectedBadge(badge)}
              className={`text-left rounded-2xl border p-4 transition-colors ${
                badge.earned
                  ? 'border-brand-accent/30 bg-surface-tint hover:border-brand-accent'
                  : 'border-brand-dark/10 bg-surface-card opacity-70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-brand-dark">{badge.title}</span>
                {badge.earned ? (
                  <Trophy className="h-4 w-4 text-blue-sky shrink-0" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-brand-dark/40 shrink-0" />
                )}
              </div>
              <p className="mt-1 text-xs text-brand-dark/70">{badge.desc}</p>
              <div className="mt-2 text-[10px] font-mono text-brand-dark/55">
                {badge.earned ? `Earned ${badge.earnedDate || ''}` : 'Locked'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 7. Monthly Attendance Calendar */}
      <div className="rounded-[1.5rem] lg:rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-brand-accent" />
            <h2 className="text-lg font-bold text-brand-dark">Monthly Attendance Calendar</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/12 hover:border-brand-accent"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono font-bold text-brand-dark min-w-[120px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-dark/12 hover:border-brand-accent"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-[10px] font-mono text-brand-dark/70">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Present</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Absent</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Late</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Excused</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand-dark/20" /> Holiday / No Record</span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1 font-mono text-[10px] text-brand-dark/50">
              {d}
            </div>
          ))}
          {calendarDays.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} />;
            const st = cell.record?.status;
            const dotClass =
              st === 'PRESENT'
                ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold'
                : st === 'ABSENT'
                ? 'bg-red-100 text-red-800 border-red-300 font-bold'
                : st === 'LATE'
                ? 'bg-amber-100 text-amber-900 border-amber-300 font-bold'
                : st === 'EXCUSED'
                ? 'bg-blue-100 text-blue-900 border-blue-300 font-bold'
                : cell.isWeekend
                ? 'bg-surface-tint/60 text-brand-dark/40 border-transparent'
                : 'bg-surface-card text-brand-dark/65 border-brand-dark/8';

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() =>
                  setSelectedDateRecord(
                    cell.record || {
                      date: cell.iso,
                      status: cell.isWeekend ? 'WEEKEND / NO SCHOOL' : 'NO RECORD',
                      remarks: '',
                    }
                  )
                }
                className={`rounded-xl border py-2 font-mono transition-colors hover:border-brand-accent ${dotClass}`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>

        {selectedDateRecord && (
          <div className="rounded-2xl bg-surface-tint p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-mono font-bold text-brand-dark">
                {selectedDateRecord.date}
              </span>{' '}
              · <span className="font-semibold text-brand-accent">{selectedDateRecord.status}</span>
              <span className="text-brand-dark/65">
                {' '}
                · {selectedDateRecord.remarks || 'Daily Roll Call'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDateRecord(null)}
              className="text-xs font-bold text-brand-accent self-start sm:self-auto"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
