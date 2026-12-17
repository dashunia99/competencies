import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  LockKeyhole,
  Plus,
  Search,
} from 'lucide-react';
import Select from '../../components/ui/Select';

const PAGE_SIZE = 8;
const FILTERS = ['Все', 'Активные', 'Заблокированные', 'Без эксперта'];
const fieldClass = 'h-10 w-full rounded-lg border border-[#CBD2DE] bg-white px-3 text-sm text-[#23252A] outline-none transition focus:border-[#E60B7B]';
const labelClass = 'mb-1.5 block text-[13px] font-medium text-[#374151]';
const cardClass = 'rounded-xl border border-[#E5E9F0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]';
const primaryButtonClass = 'inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E60B7B] to-[#F76B15] px-4 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60';

function initials(fio = '') {
  return fio.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toLocaleUpperCase('ru-RU') || 'С';
}

function expertName(user) {
  return user.expert?.fio
    || user.expert_name
    || user.assigned_expert?.fio
    || (typeof user.assigned_expert === 'string' ? user.assigned_expert : '');
}

function DateField({ value, onChange, id = 'employee-start-date' }) {
  const dateValue = value && value !== '—'
    ? /^\d{2}\.\d{2}\.\d{4}$/.test(value) ? value.split('.').reverse().join('-') : value.slice(0, 10)
    : '';
  return <input id={id} type="date" value={dateValue} onChange={onChange} className={fieldClass} />;
}

function EmployeeDetails({
  user,
  stackOptions,
  gradeOptions,
  experts,
  programs,
  assignedPrograms,
  isSaving,
  actionError,
  onSave,
  onAssignProgram,
  onToggleActive,
  activeActionUserId,
  isSavingExpert,
  expertAssignmentError,
  onAssignExpert,
  globalError,
  onBack,
}) {
  const [form, setForm] = useState(() => ({
    fio: user.fio || '',
    role_name: user.role || 'Сотрудник',
    stack_id: user.stack_id ? String(user.stack_id) : '',
    grade_id: String(user.grade_id || gradeOptions.find((item) => item.name === user.grade)?.id || ''),
    position: user.position || '',
    start_date: user.start_date || '',
  }));
  const [selectedExpertId, setSelectedExpertId] = useState(user.expert_id ? String(user.expert_id) : '');

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };
  const updateSelection = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitProfile = (event) => {
    event.preventDefault();
    const updates = {
      fio: form.fio.trim(),
      role_name: form.role_name,
      position: form.position.trim() || null,
      start_date: form.start_date || null,
    };
    if (form.stack_id) updates.stack_id = Number(form.stack_id);
    if (form.grade_id) updates.grade_id = Number(form.grade_id);
    onSave(updates);
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-medium text-[#596273] hover:text-[#191A1C]">
        <ArrowLeft className="h-4 w-4" /> К списку сотрудников
      </button>
      {globalError && <p role="alert" className="rounded-lg border border-[#F4B7C7] bg-[#FFF5F7] p-3 text-sm text-[#B42345]">{globalError}</p>}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#F6B4D3] bg-[#FFF2F8] text-base font-semibold text-[#C90065]">
            {initials(user.fio)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-[Manrope] text-2xl font-bold text-[#191A1C]">{user.fio}</h1>
            <p className="mt-1 text-sm text-[#697386]">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToggleActive(user)}
          disabled={activeActionUserId === user.id}
          className={`inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition disabled:opacity-60 ${
            user.is_active
              ? 'border-[#FDA4AF] text-[#D51D3B] hover:bg-[#FFF1F2]'
              : 'border-[#A7E6C1] text-[#16834A] hover:bg-[#EFFBF4]'
          }`}
        >
          <LockKeyhole className="h-4 w-4" />
          {user.is_active ? 'Заблокировать' : 'Разблокировать'}
        </button>
      </div>

      <section className={cardClass}>
        <h2 className="font-[Manrope] text-base font-bold text-[#202226]">Технический эксперт</h2>
        <div className="mt-6">
          <label htmlFor="employee-expert" className={labelClass}>Эксперт направления</label>
          <Select
            id="employee-expert"
            value={selectedExpertId}
            onChange={(value) => setSelectedExpertId(String(value))}
            options={[
              { value: '', label: 'Не назначен' },
              ...experts.map((expert) => ({ value: expert.id, label: expert.fio })),
            ]}
            disabled={user.role !== 'Сотрудник'}
            placeholder="Выберите эксперта"
          />
        </div>
        {expertAssignmentError && <p role="alert" className="mt-2 text-sm text-[#B42345]">{expertAssignmentError}</p>}
        <button
          type="button"
          disabled={isSavingExpert || user.role !== 'Сотрудник'}
          onClick={() => onAssignExpert(user.id, selectedExpertId ? Number(selectedExpertId) : null)}
          className="mt-4 h-10 w-full rounded-lg border border-[#D5DAE3] bg-[#F8F9FB] text-sm font-semibold text-[#596273] hover:bg-[#F1F3F6] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSavingExpert ? 'Обновляем…' : 'Обновить эксперта'}
        </button>
      </section>

      <form className={cardClass} onSubmit={submitProfile}>
        <h2 className="mb-5 font-[Manrope] text-base font-bold text-[#202226]">Основные данные</h2>
        {actionError && <p role="alert" className="mb-4 rounded-lg border border-[#F4B7C7] bg-[#FFF5F7] p-3 text-sm text-[#B42345]">{actionError}</p>}
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <div>
            <label htmlFor="employee-fio" className={labelClass}>ФИО</label>
            <input id="employee-fio" required minLength={2} value={form.fio || ''} onChange={update('fio')} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="employee-role" className={labelClass}>Роль</label>
            <Select
              id="employee-role"
              value={form.role_name || 'Сотрудник'}
              onChange={updateSelection('role_name')}
              options={['Сотрудник', 'Эксперт', 'Администратор'].map((role) => ({ value: role, label: role }))}
            />
          </div>
          <div>
            <label htmlFor="employee-stack" className={labelClass}>Направление (стек)</label>
            <Select
              id="employee-stack"
              value={form.stack_id || ''}
              onChange={updateSelection('stack_id')}
              options={[
                { value: '', label: 'Все направления' },
                ...stackOptions.map((stack) => ({ value: stack.id, label: stack.name })),
              ]}
            />
          </div>
          <div>
            <label htmlFor="employee-grade" className={labelClass}>Грейд</label>
            <Select
              id="employee-grade"
              value={form.grade_id || ''}
              onChange={updateSelection('grade_id')}
              options={[
                { value: '', label: 'Не указан' },
                ...gradeOptions.map((grade) => ({ value: grade.id, label: grade.name })),
              ]}
            />
          </div>
          <div>
            <label htmlFor="employee-position" className={labelClass}>Должность</label>
            <input id="employee-position" value={form.position || ''} onChange={update('position')} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="employee-start-date" className={labelClass}>Дата начала работы</label>
            <DateField value={form.start_date} onChange={update('start_date')} />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button type="submit" disabled={isSaving} className={primaryButtonClass}>
            {isSaving ? 'Сохраняем…' : 'Сохранить изменения'}
          </button>
        </div>
      </form>

      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[Manrope] text-base font-bold text-[#202226]">Программы обучения</h2>
          <button
            type="button"
            onClick={onAssignProgram}
            disabled={programs.length === 0 || user.role !== 'Сотрудник'}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#CBD2DE] px-3 text-sm font-semibold text-[#354052] transition hover:bg-[#F8F9FB] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Назначить программу
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {assignedPrograms.map((program) => (
            <div key={program.id} className="rounded-lg border border-[#E5E9F0] px-4 py-3 text-sm font-semibold text-[#30343B]">
              Программа «{program.name}»
            </div>
          ))}
          {assignedPrograms.length === 0 && (
            <p className="rounded-lg border border-[#E5E9F0] px-4 py-3 text-sm text-[#697386]">Программы обучения пока не назначены.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default function UsersPage({
  users,
  error,
  loading,
  activeActionUserId,
  onCreateUser,
  onAssignProgram,
  onChangeStack,
  onToggleActive,
  userId,
  selectedUser,
  stackOptions = [],
  gradeOptions = [],
  programs = [],
  assignedPrograms = [],
  isSavingProfile = false,
  isSavingExpert = false,
  expertAssignmentError = '',
  profileError = '',
  onSaveProfile,
  onAssignExpert,
  onBack,
  onOpenUser,
}) {
  const [activeFilter, setActiveFilter] = useState('Все');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [stackFilter, setStackFilter] = useState('');
  const [page, setPage] = useState(0);
  const [menuUserId, setMenuUserId] = useState(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);

  useLayoutEffect(() => {
    if (menuUserId === null) return undefined;

    const positionMenu = () => {
      const button = menuButtonRef.current;
      const menu = menuRef.current;
      if (!button || !menu) return;

      const buttonRect = button.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      const margin = 8;
      const left = Math.max(
        margin,
        Math.min(buttonRect.right - menuRect.width, window.innerWidth - menuRect.width - margin),
      );
      const spaceBelow = window.innerHeight - buttonRect.bottom - margin;
      const spaceAbove = buttonRect.top - margin;
      const top = spaceBelow >= menuRect.height + 4 || spaceBelow >= spaceAbove
        ? Math.min(buttonRect.bottom + 4, window.innerHeight - menuRect.height - margin)
        : Math.max(margin, buttonRect.top - menuRect.height - 4);

      setMenuPosition({ top, left });
    };

    positionMenu();
    window.addEventListener('resize', positionMenu);
    window.addEventListener('scroll', positionMenu, true);
    return () => {
      window.removeEventListener('resize', positionMenu);
      window.removeEventListener('scroll', positionMenu, true);
    };
  }, [menuUserId]);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const query = search.trim().toLocaleLowerCase('ru-RU');
    const matchesSearch = !query || `${user.fio} ${user.email}`.toLocaleLowerCase('ru-RU').includes(query);
    const matchesStatus = activeFilter === 'Все'
      || (activeFilter === 'Активные' && user.is_active)
      || (activeFilter === 'Заблокированные' && !user.is_active)
      || (activeFilter === 'Без эксперта'
        && user.role === 'Сотрудник'
        && !expertName(user));
    const matchesRole = !roleFilter || user.role === roleFilter;
    const matchesStack = !stackFilter || String(user.stack_id || '') === stackFilter;
    return matchesSearch && matchesStatus && matchesRole && matchesStack;
  }), [users, search, activeFilter, roleFilter, stackFilter]);

  if (userId && !selectedUser) {
    return (
      <div className="rounded-xl border border-[#E5E9F0] bg-white p-8 text-center text-sm text-[#697386]">
        {loading ? 'Загружаем карточку сотрудника…' : 'Сотрудник не найден.'}
        {!loading && <button type="button" onClick={onBack} className="ml-2 font-semibold text-[#BE075E] hover:underline">Вернуться к списку</button>}
      </div>
    );
  }

  if (userId && selectedUser) {
    return (
      <EmployeeDetails
        key={selectedUser.id}
        user={selectedUser}
        stackOptions={stackOptions}
        gradeOptions={gradeOptions}
        experts={users.filter((user) => user.role === 'Эксперт' && user.is_active)}
        programs={programs}
        assignedPrograms={assignedPrograms}
        isSaving={isSavingProfile}
        actionError={profileError}
        onSave={onSaveProfile}
        onAssignProgram={() => onAssignProgram(selectedUser)}
        onToggleActive={onToggleActive}
        activeActionUserId={activeActionUserId}
        isSavingExpert={isSavingExpert}
        expertAssignmentError={expertAssignmentError}
        onAssignExpert={onAssignExpert}
        globalError={error}
        onBack={onBack}
      />
    );
  }

  const visibleUsers = filteredUsers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const firstItem = filteredUsers.length ? page * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min((page + 1) * PAGE_SIZE, filteredUsers.length);

  return (
    <section className="w-full max-w-[1360px] rounded-xl border border-[#E5E9F0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-[Manrope] text-xl font-bold text-[#191A1C]">Сотрудники</h1>
        <button type="button" onClick={onCreateUser} className={primaryButtonClass}>
          <Plus className="h-4 w-4" strokeWidth={2.2} /> Добавить сотрудника
        </button>
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg border border-[#F4B7C7] bg-[#FFF5F7] p-3 text-sm text-[#B42345]">{error}</p>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Фильтр сотрудников">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              onClick={() => { setActiveFilter(filter); setPage(0); }}
              className={`h-9 rounded-lg border px-3 text-sm font-medium transition ${
                activeFilter === filter
                  ? 'border-[#F2B1D0] bg-[#FFF5FA] text-[#BE075E]'
                  : 'border-transparent text-[#566071] hover:bg-[#F7F8FA]'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737D8D]" />
            <input
              type="search"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(0); }}
              placeholder="Поиск сотрудника"
              aria-label="Поиск сотрудника"
              className="h-9 w-[210px] rounded-lg border border-[#CBD2DE] pl-9 pr-3 text-sm outline-none placeholder:text-[#858D9B] focus:border-[#E60B7B]"
            />
          </label>
          <label className="relative">
            <span className="sr-only">Роль</span>
            <select value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(0); }} className="h-9 appearance-none rounded-lg border border-[#CBD2DE] bg-white pl-3 pr-8 text-sm text-[#374151] outline-none focus:border-[#E60B7B]">
              <option value="">Роль: Все</option>
              <option>Сотрудник</option>
              <option>Эксперт</option>
              <option>Администратор</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]" />
          </label>
          <label className="relative">
            <span className="sr-only">Направление</span>
            <select value={stackFilter} onChange={(event) => { setStackFilter(event.target.value); setPage(0); }} className="h-9 max-w-[190px] appearance-none rounded-lg border border-[#CBD2DE] bg-white pl-3 pr-8 text-sm text-[#374151] outline-none focus:border-[#E60B7B]">
              <option value="">Направление: Все</option>
              {stackOptions.map((stack) => <option key={stack.id} value={stack.id}>{stack.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667085]" />
          </label>
        </div>
      </div>

      {loading && <p className="py-8 text-center text-sm text-[#697386]">Загружаем сотрудников…</p>}
      {!loading && (
        <div className="mt-5 w-full max-w-[1360px] overflow-x-auto">
          <table className="w-full min-w-[980px] table-fixed border-collapse text-left">
            <colgroup>
              <col style={{ width: '26%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '18%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '10%' }} />
            </colgroup>
            <thead>
              <tr className="border-y border-[#E7EAF0] text-sm font-medium text-[#596273]">
                <th className="px-2.5 py-3.5 font-medium">Сотрудник ↓</th>
                <th className="px-2.5 py-3.5 font-medium">Роль</th>
                <th className="px-2.5 py-3.5 font-medium">Направление и грейд</th>
                <th className="px-2.5 py-3.5 font-medium">Закреплённый эксперт</th>
                <th className="px-2.5 py-3.5 font-medium">Статус</th>
                <th className="px-2.5 py-3.5 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EAF0]">
              {visibleUsers.map((user) => (
                <tr key={user.id} className="group hover:bg-[#FCFCFD]">
                  <td className="px-2.5 py-3.5">
                    <button type="button" onClick={() => onOpenUser(user)} className="flex min-w-0 items-center gap-3 text-left">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2F4F7] text-[13px] font-semibold text-[#596273]">{initials(user.fio)}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-[#202226]">{user.fio}</span>
                        <span className="mt-0.5 block truncate text-sm text-[#697386]">{user.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-2.5 py-3.5">
                    <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[13px] font-medium text-[#344054]">{user.role || '—'}</span>
                  </td>
                  <td className="px-2.5 py-3.5">
                    {user.role !== 'Сотрудник' ? (
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[13px] font-medium text-[#1769E0]">Все направления</span>
                    ) : user.stack ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[13px] font-medium text-[#1769E0]">{user.stack}</span>
                        {user.grade && user.grade !== '—' && <span className="rounded-full bg-[#FFF0F7] px-2.5 py-1 text-[13px] font-medium text-[#BE075E]">{user.grade}</span>}
                      </div>
                    ) : <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[13px] font-medium text-[#1769E0]">Все направления</span>}
                  </td>
                  <td className="px-2.5 py-3.5 text-sm text-[#30343B]">
                    {user.role !== 'Сотрудник' ? '—' : expertName(user) || <span className="rounded-full bg-[#FFF6E8] px-2.5 py-1 text-[13px] font-medium text-[#B54708]">Требуется эксперт</span>}
                  </td>
                  <td className="px-2.5 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium ${
                      user.is_active ? 'bg-[#ECFDF3] text-[#087443]' : 'bg-[#F2F4F7] text-[#596273]'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${user.is_active ? 'bg-[#12B76A]' : 'bg-[#667085]'}`} />
                      {user.is_active ? 'Активен' : 'Заблокирован'}
                    </span>
                  </td>
                  <td className="relative px-2.5 py-3.5 text-right">
                    <button
                      type="button"
                      ref={menuUserId === user.id ? menuButtonRef : null}
                      aria-label={`Действия: ${user.fio}`}
                      aria-expanded={menuUserId === user.id}
                      onClick={(event) => {
                        if (menuUserId === user.id) {
                          setMenuUserId(null);
                          return;
                        }
                        menuButtonRef.current = event.currentTarget;
                        setMenuUserId(user.id);
                      }}
                      className="rounded-md p-1.5 text-[#697386] hover:bg-[#F2F4F7] hover:text-[#202226]"
                    >
                      <Ellipsis className="h-5 w-5" />
                    </button>
                    {menuUserId === user.id && (
                      createPortal(
                        <div
                          ref={menuRef}
                          style={menuPosition}
                          className="fixed z-50 max-h-[calc(100vh-1rem)] w-48 overflow-y-auto rounded-lg border border-[#E5E9F0] bg-white p-1 text-left shadow-lg"
                        >
                        <button type="button" onClick={() => { onOpenUser(user); setMenuUserId(null); }} className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#F7F8FA]">Открыть карточку</button>
                        {user.role === 'Сотрудник' && (
                          <>
                            <button type="button" onClick={() => { onChangeStack(user); setMenuUserId(null); }} className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#F7F8FA]">{user.stack ? 'Сменить стек' : 'Назначить стек'}</button>
                            <button type="button" onClick={() => { onAssignProgram(user); setMenuUserId(null); }} className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#F7F8FA]">Назначить программу</button>
                          </>
                        )}
                        <button type="button" disabled={activeActionUserId === user.id} onClick={() => { onToggleActive(user); setMenuUserId(null); }} className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-[#F7F8FA] disabled:opacity-50">
                          {user.is_active ? 'Заблокировать' : 'Разблокировать'}
                        </button>
                        </div>,
                        document.body,
                      )
                    )}
                  </td>
                </tr>
              ))}
              {visibleUsers.length === 0 && (
                <tr><td colSpan="6" className="px-3 py-10 text-center text-sm text-[#697386]">{error ? 'Не удалось загрузить сотрудников.' : 'Сотрудники не найдены.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EAF0] pt-4 text-sm text-[#475467]">
        <span>Показано {firstItem}–{lastItem} из {filteredUsers.length} сотрудников</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#D0D5DD] px-3 font-medium hover:bg-[#F8F9FB] disabled:cursor-not-allowed disabled:opacity-45">
            <ChevronLeft className="h-4 w-4" /> Назад
          </button>
          <button type="button" disabled={(page + 1) * PAGE_SIZE >= filteredUsers.length} onClick={() => setPage((current) => current + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#D0D5DD] px-3 font-medium hover:bg-[#F8F9FB] disabled:cursor-not-allowed disabled:opacity-45">
            Вперёд <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
