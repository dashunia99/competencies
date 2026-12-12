import { useState } from 'react';

const EMPTY_FORM = {
  fio: '',
  email: '',
  password: '',
  role_name: 'Сотрудник',
};

export default function CreateUserModal({ error, isSaving, onSubmit, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-800">Создать пользователя</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(form);
          }}
          className="space-y-4"
        >
          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <div>
            <label htmlFor="create-user-fio" className="mb-1 block text-xs font-semibold uppercase text-slate-700">ФИО</label>
            <input id="create-user-fio" required minLength={2} value={form.fio} onChange={updateField('fio')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="create-user-email" className="mb-1 block text-xs font-semibold uppercase text-slate-700">Email</label>
            <input id="create-user-email" type="email" required value={form.email} onChange={updateField('email')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="create-user-password" className="mb-1 block text-xs font-semibold uppercase text-slate-700">Пароль</label>
            <input id="create-user-password" type="password" required minLength={12} value={form.password} onChange={updateField('password')} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="create-user-role" className="mb-1 block text-xs font-semibold uppercase text-slate-700">Роль</label>
            <select id="create-user-role" required value={form.role_name} onChange={updateField('role_name')} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="Сотрудник">Сотрудник</option>
              <option value="Эксперт">Эксперт</option>
              <option value="Администратор">Администратор</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-xs text-slate-600">Отмена</button>
            <button type="submit" disabled={isSaving} className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
              {isSaving ? 'Создаём…' : 'Создать пользователя'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
