import { Activity, CheckCircle2, FolderKanban, Plus, Radio, Users } from 'lucide-react';
import { useTranslation } from '../../../shared/i18n/useTranslation';
import { useSocket } from '../../../shared/socket/useSocket';
import { Button } from '../../../shared/ui/Button';
import { useAuthStore } from '../../../stores/authStore';

// Shown until the Workspaces/Boards modules provide real numbers
const NO_DATA = '—';

export function DashboardPage() {
  const { t, format } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { isConnected: socketConnected } = useSocket();

  const stats = [
    {
      label: t.dashboard.stats.activeWorkspaces,
      value: NO_DATA,
      icon: FolderKanban,
      color: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-500/10',
    },
    {
      label: t.dashboard.stats.openTasks,
      value: NO_DATA,
      icon: CheckCircle2,
      color: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10',
    },
    {
      label: t.dashboard.stats.teamMembers,
      value: NO_DATA,
      icon: Users,
      color: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10',
    },
    {
      label: t.dashboard.stats.realtimeStatus,
      value: socketConnected ? t.dashboard.stats.connected : t.dashboard.stats.standby,
      icon: Radio,
      color: socketConnected
        ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10'
        : 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-800',
    },
  ];

  const greeting = format(t.dashboard.greeting, { name: user?.name?.split(' ')[0] ?? '' });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {greeting}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {t.dashboard.subtitle}
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          <span>{t.dashboard.newWorkspace}</span>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </span>
              <div className={`rounded-xl p-2 ${stat.color}`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Boards & Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t.dashboard.recentBoards}
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {t.dashboard.comingSoonBadge}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {t.dashboard.sampleBoardTitle}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t.dashboard.sampleBoardDesc}
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { title: t.dashboard.columnsPreview.todo, count: 4, dot: 'bg-slate-400' },
                { title: t.dashboard.columnsPreview.inProgress, count: 5, dot: 'bg-indigo-500' },
                { title: t.dashboard.columnsPreview.done, count: 3, dot: 'bg-emerald-500' },
              ].map((col) => (
                <div
                  key={col.title}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                    <span className="text-sm font-medium">{col.title}</span>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {col.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t.dashboard.activityTitle}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {t.dashboard.activityEmpty}
          </p>
        </div>
      </div>
    </div>
  );
}
