import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';

const STATUS_LABELS = {
  approved: 'Принято',
  returned: 'Возвращено',
  pending: 'На проверке',
  in_progress: 'В процессе',
  not_started: 'Не начато',
  needs_help: 'Нужна помощь',
};

const STATUS_STYLES = {
  approved: 'border-[#9BEFC0] bg-[#E4FBEF] text-[#087A3D]',
  returned: 'border-[#FFB3BD] bg-[#FFF0F1] text-[#D8243F]',
  pending: 'border-[#FFD36A] bg-[#FFF7DE] text-[#A95C00]',
  in_progress: 'border-[#FFD36A] bg-[#FFF7DE] text-[#A95C00]',
  not_started: 'border-[#E5E7EB] bg-[#F4F5F8] text-[#6C7382]',
  needs_help: 'border-[#D1D5DB] bg-[#F4F5F8] text-[#6C7382]',
};

export default function ProgramPage({ program, stack, expandedThemes, onToggleTheme, onOpenTask }) {
  if (!program) return null;

  const sections = program.themes.flatMap((theme) => theme.subthemes.flatMap((subtheme) => subtheme.sections));
  const totalCount = sections.length;
  const completedCount = sections.filter((section) => section.status === 'approved' || section.status === 'Принято').length;
  const progress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="flex min-h-[108px] flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#E5E7EB] bg-white px-7 py-5">
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <h1 lang="ru" className="break-words font-[Manrope] text-[24px] font-bold text-[#191A1C] hyphens-auto">{program.title}</h1>
          <p className="mt-1 text-sm text-[#6C7382]">{stack}</p>
        </div>
        <div className="w-[240px] shrink-0 rounded-xl border border-[#E5E7EB] px-4 py-3">
          <div className="flex items-center justify-between text-xs text-[#191A1C]">
            <span>Общий прогресс</span>
            <span className="font-semibold">{progress}%</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-[#F1F2F4]"
            role="progressbar"
            aria-label="Общий прогресс программы"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)',
              }}
            />
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {program.themes.map((theme) => {
          const isExpanded = expandedThemes[theme.id] !== false;
          const themeSections = theme.subthemes.flatMap((subtheme) => subtheme.sections);
          return (
            <section key={theme.id} className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
              <button
                type="button"
                onClick={() => onToggleTheme(theme.id)}
                aria-expanded={isExpanded}
              className="flex min-h-[60px] w-full items-center gap-3 px-6 py-3 text-left text-sm font-semibold text-[#191A1C] transition-colors hover:bg-[#FAFAFB]"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6C7382]">
                  {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </span>
              <span lang="ru" className="min-w-0 flex-1 break-words hyphens-auto">{theme.title}</span>
              <span className="shrink-0 text-xs font-normal text-[#6C7382]">{themeSections.length} заданий</span>
              </button>
              {isExpanded && (
                <div className="space-y-3 border-t border-[#E5E7EB] p-4">
                  {theme.subthemes.map((subtheme) => (
                    <div key={subtheme.id} className="space-y-3">
                      {theme.subthemes.length > 1 && (
                        <h2 lang="ru" className="break-words px-2 pt-1 text-sm font-semibold text-[#191A1C] hyphens-auto">
                          {subtheme.number && `${subtheme.number} `}{subtheme.title}
                        </h2>
                      )}
                      {subtheme.sections.map((section) => {
                        const rawStatus = section.status;
                        const status = STATUS_LABELS[rawStatus]
                          ? rawStatus
                          : rawStatus === 'Принято'
                            ? 'approved'
                            : rawStatus === 'Возвращено'
                              ? 'returned'
                              : rawStatus === 'На проверке'
                                ? 'pending'
                                : 'not_started';
                        const label = STATUS_LABELS[status] || section.status || 'Не начато';
                        const isNotStarted = status === 'not_started';
                        return (
                          <article
                            key={section.id}
                            className={`grid min-h-[66px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-xl border px-5 py-3 sm:flex ${
                              isNotStarted ? 'border-[#191A1C]' : 'border-[#E5E7EB]'
                            }`}
                          >
                            <span
                              className={`row-span-2 flex h-8 min-w-8 items-center justify-center rounded-lg px-1 text-xs font-semibold sm:row-span-1 ${
                                isNotStarted ? 'text-white' : 'bg-[#F4F5F8] text-[#191A1C]'
                              }`}
                              style={isNotStarted ? { background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' } : undefined}
                            >
                              {section.number}
                            </span>
                            <span lang="ru" className="min-w-0 break-words text-sm font-semibold text-[#191A1C] hyphens-auto sm:flex-1">{section.title}</span>
                            <div className="col-start-2 flex flex-wrap items-center justify-between gap-3 sm:contents">
                              <span className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs ${STATUS_STYLES[status] || STATUS_STYLES.not_started}`}>
                                {label}
                              </span>
                              <button
                                type="button"
                                onClick={() => onOpenTask(section.taskId)}
                                aria-label={`${isNotStarted ? 'Открыть' : 'Перейти к'} заданию ${section.number}`}
                                className={`flex h-9 min-w-[84px] items-center justify-center rounded-lg border ${
                                  isNotStarted
                                    ? 'border-transparent px-4 text-xs font-semibold text-white'
                                    : 'border-[#E5E7EB] text-[#6C7382] hover:border-[#D1D5DB]'
                                }`}
                                style={isNotStarted ? { background: 'linear-gradient(90deg, #E60B7B 0%, #F76B15 100%)' } : undefined}
                              >
                                {isNotStarted ? 'Открыть' : <ArrowRight className="h-4 w-4" />}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
