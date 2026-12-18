import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatePanel from '../../components/states/StatePanel';

export default function TasksEmptyState() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[Manrope] text-[24px] font-bold text-[#191A1C]">Мои задания</h1>
        <p className="mt-2 text-sm text-[#7D8592]">Практические работы по вашей программе обучения и статусы проверки</p>
      </header>
      <StatePanel className="app-state--empty">
        <span className="app-state__icon" aria-hidden="true"><ClipboardList size={22} strokeWidth={1.5} /></span>
        <span className="app-state__caption">Список пуст</span>
        <h2 className="app-state__title">Пока нет активных практических заданий</h2>
        <p className="app-state__description">Задания появляются по мере прохождения тем и разделов в программе обучения или назначения администратором. Перейдите в программу, чтобы выбрать и начать работу.</p>
        <div className="app-state__actions">
          <Link className="app-state__button app-state__button--primary" to="/employee/program">Перейти к программе обучения</Link>
          <Link className="app-state__button" to="/employee/profile">Открыть профиль</Link>
        </div>
      </StatePanel>
    </div>
  );
}
