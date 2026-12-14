import { ChevronDown, Mail } from 'lucide-react';

function splitFio(fio = '') {
  const parts = fio.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  };
}

export default function ProfilePage({ user }) {
  const fioParts = splitFio(user?.fio);
  const firstName = fioParts.firstName;
  const lastName = fioParts.lastName;
  const email = user?.email || '';
  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'С';

  const fieldClass = 'h-[48px] w-full rounded-xl border border-[#D1D5DB] px-4 text-sm text-[#191A1C] outline-none';

  return (
    <div className="w-full">
      <section className="flex items-center">
        <div
          className="flex h-[128px] w-[128px] shrink-0 items-center justify-center rounded-full p-[5px]"
          style={{ background: 'linear-gradient(135deg, #F76B15 0%, #E60B7B 100%)' }}
        >
          <div className="flex h-full w-full items-center justify-center rounded-full border-[5px] border-white bg-[#191A1C] text-[28px] font-semibold text-white">
            {initials}
          </div>
        </div>
        <div className="ml-7">
          <h1 className="font-[Manrope] text-[32px] font-bold leading-tight text-[#191A1C]">{user?.fio || 'Сотрудник'}</h1>
          <p className="mt-1 text-[16px] text-[#6C7382]">{email}</p>
        </div>
      </section>

      <section className="mt-12 space-y-5">
        <div className="grid grid-cols-2 gap-5">
          <label className="block">
            <span className="mb-2 block text-sm text-[#191A1C]">Имя</span>
            <input className={fieldClass} value={firstName} readOnly />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-[#191A1C]">Фамилия</span>
            <input className={fieldClass} value={lastName} readOnly />
          </label>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm text-[#191A1C]">Почта</span>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#191A1C]" strokeWidth={1.8} />
            <input className={`${fieldClass} pl-11`} value={email} readOnly />
          </div>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-[#191A1C]">Направление</span>
          <input className={fieldClass} value={user?.stack || 'Не назначено'} readOnly />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-[#191A1C]">Грейд</span>
          <input className={fieldClass} value={user?.grade || '—'} readOnly />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-[#191A1C]">Должность</span>
          <input className={fieldClass} value={user?.position || '—'} readOnly />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-[#191A1C]">Дата начала работы</span>
          <div className="relative">
            <input className={`${fieldClass} pr-11`} value={user?.startDate || '—'} readOnly />
            <ChevronDown className="absolute right-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6C7382]" strokeWidth={1.8} />
          </div>
        </label>
      </section>
    </div>
  );
}
