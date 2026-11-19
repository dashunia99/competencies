import Header from './Header';

export default function AppLayout({ user, role, activePage, onNavigate, onLogout, pendingReviewCount, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f8] font-sans text-slate-800">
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
