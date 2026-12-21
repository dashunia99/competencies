import { NavLink } from 'react-router-dom';
import { ChevronRight, LogOut, Search } from 'lucide-react';
import { initials } from './expertApi';
import './expert.css';
import './expert-visual.css';
import logoMark from './assets/webant-mark.svg';
import StateErrorBoundary from '../../../components/states/StateErrorBoundary';
import { Suspense } from 'react';
import LoadingState from '../../../components/states/LoadingState';

const navigation = [
  ['profile', 'Профиль'], ['reviews', 'Очередь ревью'], ['matrix', 'Матрица'],
  ['programs', 'Программа обучения'], ['tasks', 'Задания'],
];

export default function ExpertShell({ user, page, pendingCount, onLogout, children }) {
  return (
    <div className="expert-workspace" data-page={page}>
      <aside className="ex-sidebar" aria-label="Кабинет эксперта">
        <NavLink to="/expert/profile" className="ex-logo" aria-label="Webant — профиль эксперта">
          <img className="ex-logo-mark" src={logoMark} width="35" height="30" alt="" />
          <span><strong>webant</strong><small>Студия IT-разработки</small></span>
        </NavLink>
        <div className="ex-sidebar-search"><Search size={20} strokeWidth={1.8} aria-hidden="true" /><span>Поиск</span></div>
        <nav className="ex-navigation" aria-label="Основная навигация">
          {navigation.map(([key, title]) => (
            <NavLink key={key} to={`/expert/${key}`} className={() => `ex-nav-link ${page === key || (key === 'matrix' && page === 'matrix-editor') ? 'is-active' : ''}`}>
              <span>{title}</span>{key === 'reviews' && pendingCount > 0 ? <span className="ex-count">{pendingCount}</span> : <ChevronRight className="ex-nav-arrow" size={18} strokeWidth={1.8} aria-hidden="true" />}
            </NavLink>
          ))}
        </nav>
        <div className="ex-account"><span className="ex-avatar">{initials(user.fio)}</span><div><strong>{user.fio}</strong><small>{user.email || 'Технический эксперт'}</small></div><button className="ex-icon ex-account-logout" onClick={onLogout} aria-label="Выйти"><LogOut size={20} strokeWidth={1.7} /></button></div>
      </aside>
      <main className="ex-main"><StateErrorBoundary><Suspense fallback={<LoadingState />}>{children}</Suspense></StateErrorBoundary></main>
    </div>
  );
}
