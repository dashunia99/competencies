export default function ProgramPage({ program, stack, expandedThemes, onToggleTheme, onNavigate, onOpenTask }) {
  if (!program) return null;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('profile')}
        className="flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-slate-900"
      >
        <span>← В кабинет</span>
      </button>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">{program.title}</h2>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Стек: {stack}
        </span>
      </div>
      <div className="space-y-4">
        {program.themes.map((theme) => {
          const isExpanded = expandedThemes[theme.id] !== false;
          return (
            <section key={theme.id} className="space-y-2">
              <button
                type="button"
                onClick={() => onToggleTheme(theme.id)}
                className="flex w-full items-center justify-between rounded-xl bg-[#e9ecf1] px-5 py-3.5 text-left text-xs font-bold tracking-wide text-slate-800 transition-colors hover:bg-[#dfe3ea]"
              >
                <span className="flex items-center space-x-2">
                  <span className="text-slate-600">{isExpanded ? '▾' : '▸'}</span>
                  <span>{theme.title}</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500">{theme.subthemes.length} подтемы</span>
              </button>
              {isExpanded && (
                <div className="space-y-2 pl-2 transition-all">
                  {theme.subthemes.map((subtheme) => (
                    <section key={subtheme.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
                      <div className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center space-x-4">
                          <span className="w-6 text-xs font-semibold text-slate-400">{subtheme.number}</span>
                          <span className="text-sm font-bold text-slate-900">{subtheme.title}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="text-xs text-slate-400">план {subtheme.planTime}</span>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            subtheme.status === 'Принято' ? 'bg-[#e7f7ed] text-[#1e8346]' :
                            subtheme.status === 'Возвращено' ? 'bg-[#fdebee] text-[#cf2a45]' :
                            subtheme.status === 'На проверке' ? 'bg-[#fef4e5] text-[#b47113]' :
                            'bg-[#f0f2f5] text-slate-600'
                          }`}>
                            {subtheme.status}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-2.5 border-t border-slate-100 bg-slate-50/70 p-4 pl-12">
                        <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Задания и материалы:
                        </div>
                        {subtheme.sections.map((section) => (
                          <div key={section.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3.5 transition-colors hover:border-slate-300">
                            <div>
                              <div className="text-xs font-bold text-slate-900">{section.number} {section.title}</div>
                              <div className="mt-0.5 flex items-center space-x-2 text-[11px] text-slate-500">
                                <span>Компетенция: <strong>{section.competency}</strong></span>
                                <span>•</span>
                                <span>Материалов: {section.materials.length}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenTask(section.taskId)}
                              className="whitespace-nowrap rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
                            >
                              Открыть задание →
                            </button>
                          </div>
                        ))}
                      </div>
                    </section>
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
