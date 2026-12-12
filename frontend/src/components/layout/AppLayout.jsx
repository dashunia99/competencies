import Header from './Header';

export default function AppLayout({ user, role, activePage, onNavigate, onLogout, pendingReviewCount, children }) {
  return (
    <div className={`flex min-h-screen bg-white font-[Inter] text-[#191A1C] ${role === 'Сотрудник' ? 'flex-row' : 'flex-col'}`}>
      <Header
        user={user}
        role={role}
        activePage={activePage}
        onNavigate={onNavigate}
        onLogout={onLogout}
        pendingReviewCount={pendingReviewCount}
      />
      {children}
    </div>
  );
}
