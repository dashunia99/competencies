import './states.css';

export default function StatePanel({ children, fullPage = false, className = '', ...props }) {
  return (
    <section className={`app-state ${fullPage ? 'app-state--page' : ''} ${className}`} {...props}>
      <div className="app-state__body">{children}</div>
    </section>
  );
}
