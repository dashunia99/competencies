import StatePanel from './StatePanel';

export default function LoadingState({ title = 'Загрузка…', description = 'Пожалуйста, подождите', fullPage = false }) {
  return (
    <StatePanel fullPage={fullPage} role="status" aria-live="polite" aria-busy="true">
      <span className="app-state__spinner" aria-hidden="true" />
      <h2 className="app-state__title app-state__title--loading">{title}</h2>
      <p className="app-state__description">{description}</p>
    </StatePanel>
  );
}
