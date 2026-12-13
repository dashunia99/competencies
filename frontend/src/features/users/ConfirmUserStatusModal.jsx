import { LockKeyhole, X } from 'lucide-react';

export default function ConfirmUserStatusModal({
  user,
  isSaving,
  error,
  onConfirm,
  onClose,
}) {
  if (!user) return null;

  const isBlocking = user.is_active;
  const subject = user.role === 'Сотрудник' ? 'Сотрудник' : user.role === 'Эксперт' ? 'Эксперт' : 'Пользователь';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191A1C]/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) onClose();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="user-status-heading"
        aria-describedby="user-status-description"
        className="relative w-full max-w-[440px] rounded-xl border border-[#E5E9F0] bg-white p-6 text-center shadow-[0_20px_60px_rgba(16,24,40,0.22)]"
      >
        <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${isBlocking ? 'bg-[#FFF1F2] text-[#E3222A]' : 'bg-[#ECFDF3] text-[#138A50]'}`}>
          <LockKeyhole className="h-6 w-6" strokeWidth={1.8} />
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Закрыть"
          className="absolute right-4 top-4 rounded-md p-1.5 text-[#697386] hover:bg-[#F2F4F7] disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 id="user-status-heading" className="mt-4 font-[Manrope] text-lg font-bold text-[#202226]">
          {isBlocking ? 'Заблокировать учётную запись?' : 'Разблокировать учётную запись?'}
        </h2>
        <p id="user-status-description" className="mx-auto mt-3 max-w-[360px] text-sm leading-5 text-[#596273]">
          {isBlocking
            ? `${subject} ${user.fio} потеряет доступ к входу в систему. Материалы, история оценок и результаты обучения сохранятся в базе.`
            : `${subject} ${user.fio} снова сможет войти в систему. Материалы, история оценок и результаты обучения останутся без изменений.`}
        </p>
        {error && <p role="alert" className="mt-4 rounded-lg border border-[#F4B7C7] bg-[#FFF5F7] p-3 text-left text-sm text-[#B42345]">{error}</p>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-10 rounded-lg border border-[#CBD2DE] px-4 text-sm font-semibold text-[#3D4655] transition hover:bg-[#F8F9FB] disabled:opacity-60"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSaving}
            className={`h-10 rounded-lg px-4 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isBlocking ? 'bg-[#E3222A] hover:bg-[#C91B22]' : 'bg-[#16834A] hover:bg-[#126B3C]'
            }`}
          >
            {isSaving ? 'Сохраняем…' : isBlocking ? 'Заблокировать' : 'Разблокировать'}
          </button>
        </div>
      </section>
    </div>
  );
}
