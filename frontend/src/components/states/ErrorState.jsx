import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatePanel from './StatePanel';

export default function ErrorState({
  title = 'Что-то пошло не так',
  description = 'Не удалось выполнить запрос или открыть страницу. Попробуйте повторить действие или вернуться назад.',
  onRetry,
  onBack,
  fullPage = false,
}) {
  const navigate = useNavigate();
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState('');
  const retry = async () => {
    if (retrying) return;
    if (!onRetry) { window.location.reload(); return; }
    setRetrying(true);
    setRetryError('');
    try { await onRetry(); }
    catch { setRetryError('Повторная попытка не удалась. Попробуйте ещё раз.'); }
    finally { setRetrying(false); }
  };
  const back = () => {
    if (onBack) { onBack(); return; }
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };
  return (
    <StatePanel fullPage={fullPage} role="alert">
      <span className="app-state__eyebrow">Ошибка</span>
      <h2 className="app-state__title">{title}</h2>
      <p className="app-state__description">{description}</p>
      {retryError && <p className="app-state__description" role="alert">{retryError}</p>}
      <div className="app-state__actions">
        <button type="button" className="app-state__button app-state__button--primary" onClick={retry} disabled={retrying}>
          {retrying ? 'Повторяем…' : 'Повторить'}
        </button>
        <button type="button" className="app-state__button" onClick={back}>Назад</button>
      </div>
    </StatePanel>
  );
}
