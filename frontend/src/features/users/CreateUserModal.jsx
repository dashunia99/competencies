import { useState } from 'react';
import { X } from 'lucide-react';
import Select from '../../components/ui/Select';

const EMPTY_FORM = {
  fio: '',
  email: '',
  password: '',
  role_name: 'Сотрудник',
  start_date: '',
  stack_id: '',
  grade_id: '',
  expert_id: '',
  position: '',
};

const inputClass = 'h-10 w-full rounded-lg border border-[#CBD2DE] bg-white px-3 text-sm text-[#23252A] outline-none transition placeholder:text-[#98A2B3] focus:border-[#E60B7B]';
const labelClass = 'mb-1.5 block text-[13px] font-medium text-[#30343B]';
const sectionClass = 'space-y-3';

export default function CreateUserModal({
  error,
  isSaving,
  stackOptions = [],
  gradeOptions = [],
  experts = [],
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };
  const updateSelection = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitForm = (event) => {
    event.preventDefault();
    const payload = {
      fio: form.fio.trim(),
      email: form.email.trim(),
      password: form.password,
      role_name: form.role_name,
      start_date: form.start_date || null,
      position: form.position.trim() || null,
    };
    if (form.stack_id) payload.stack_id = Number(form.stack_id);
    if (form.grade_id) payload.grade_id = Number(form.grade_id);
    if (form.role_name === 'Сотрудник' && form.expert_id) payload.expert_id = Number(form.expert_id);
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#191A1C]/35 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="create-user-heading" className="my-auto w-full max-w-[540px] rounded-xl border border-[#E5E9F0] bg-white p-6 shadow-[0_20px_60px_rgba(16,24,40,0.2)] sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="create-user-heading" className="font-[Manrope] text-lg font-bold text-[#191A1C]">Создание учётной записи</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="rounded-md p-1.5 text-[#697386] hover:bg-[#F2F4F7] hover:text-[#191A1C]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submitForm} className="space-y-5">
          {error && <p role="alert" className="rounded-lg border border-[#F4B7C7] bg-[#FFF5F7] p-3 text-sm text-[#B42345]">{error}</p>}

          <section className={sectionClass}>
            <h3 className="text-sm font-semibold text-[#23252A]">Данные сотрудника</h3>
            <div>
              <label htmlFor="create-user-fio" className={labelClass}>ФИО</label>
              <input id="create-user-fio" autoComplete="name" required minLength={2} value={form.fio} onChange={updateField('fio')} className={inputClass} />
            </div>
          </section>

          <section className={sectionClass}>
            <h3 className="text-sm font-semibold text-[#23252A]">Учётная запись</h3>
            <div>
              <label htmlFor="create-user-email" className={labelClass}>Корпоративная почта</label>
              <input id="create-user-email" type="email" autoComplete="email" required value={form.email} onChange={updateField('email')} className={inputClass} />
            </div>
            <div>
              <label htmlFor="create-user-password" className={labelClass}>Временный пароль</label>
              <input id="create-user-password" type="password" autoComplete="new-password" required minLength={12} value={form.password} onChange={updateField('password')} className={inputClass} />
            </div>
          </section>

          <section className={sectionClass}>
            <h3 className="text-sm font-semibold text-[#23252A]">Работа и специализация</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="create-user-role" className={labelClass}>Роль в системе</label>
                <Select
                  id="create-user-role"
                  value={form.role_name}
                  onChange={updateSelection('role_name')}
                  options={['Сотрудник', 'Эксперт', 'Администратор'].map((role) => ({ value: role, label: role }))}
                />
              </div>
              <div>
                <label htmlFor="create-user-start-date" className={labelClass}>Дата начала работы</label>
                <input id="create-user-start-date" type="date" value={form.start_date} onChange={updateField('start_date')} className={inputClass} />
              </div>
              <div>
                <label htmlFor="create-user-stack" className={labelClass}>Направление (стек)</label>
                <Select
                  id="create-user-stack"
                  value={form.stack_id}
                  onChange={updateSelection('stack_id')}
                  options={[
                    { value: '', label: 'Не выбрано' },
                    ...stackOptions.map((stack) => ({ value: stack.id, label: stack.name })),
                  ]}
                />
              </div>
              <div>
                <label htmlFor="create-user-grade" className={labelClass}>Грейд</label>
                <Select
                  id="create-user-grade"
                  value={form.grade_id}
                  onChange={updateSelection('grade_id')}
                  options={[
                    { value: '', label: 'Не выбран' },
                    ...gradeOptions.map((grade) => ({ value: grade.id, label: grade.name })),
                  ]}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="create-user-position" className={labelClass}>Должность</label>
                <input id="create-user-position" value={form.position} onChange={updateField('position')} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="create-user-expert" className={labelClass}>Закреплённый технический эксперт</label>
                <Select
                  id="create-user-expert"
                  disabled={form.role_name !== 'Сотрудник'}
                  value={form.expert_id}
                  onChange={updateSelection('expert_id')}
                  options={[
                    { value: '', label: 'Не назначен' },
                    ...experts.filter((expert) => expert.is_active).map((expert) => ({ value: expert.id, label: expert.fio })),
                  ]}
                  placeholder="Выберите эксперта"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-2 border-t border-[#E9ECF1] pt-4">
            <button type="button" onClick={onClose} className="h-10 rounded-lg border border-[#CBD2DE] px-4 text-sm font-medium text-[#3D4655] transition hover:bg-[#F8F9FB]">Отмена</button>
            <button type="submit" disabled={isSaving} className="inline-flex h-10 items-center justify-center rounded-lg bg-gradient-to-r from-[#E60B7B] to-[#F76B15] px-4 text-sm font-semibold text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? 'Создаём…' : 'Создать аккаунт'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
