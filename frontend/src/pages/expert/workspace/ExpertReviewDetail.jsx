import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, getSubmission } from './expertApi';
import { Notice, Status } from './ExpertUi';

export default function ExpertReviewDetail({ submissionId, files, verdict, comment, fileError, onVerdictChange, onCommentChange, onOpenFile, onClose, onSubmit, isSaving }) {
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    getSubmission(submissionId).then((result) => { if (active) { setCard(result); setError(''); } }).catch((failure) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [submissionId, reload]);
  const current = card?.id === Number(submissionId) ? card : null;
  if (!current) return <><button className="ex-back" onClick={onClose}>← В очередь ревью</button><Notice error>{error}</Notice>{error ? <button className="ex-button" onClick={() => { setError(''); setReload((value) => value + 1); }}>Повторить</button> : <p role="status">Загружаем решение…</p>}</>;
  const links = current.link?.split('\n').filter(Boolean) || [];
  const attachments = files.filter((file) => file.submission_id === current.id);
  const submissionStack = Object.prototype.hasOwnProperty.call(current, 'stack')
    ? current.stack
    : current.task?.stack ?? current.employee?.stack;
  return <div className="ex-review-detail">
    <Link to="/expert/reviews" className="ex-back">Задания / Очередь ревью</Link>
    <header className="ex-heading"><h1>{current.task?.name || 'Проверка задания'}</h1><Status value={current.status} /></header>
    <dl className="ex-card ex-meta"><div><dt>Сотрудник</dt><dd>{current.employee?.fio || '—'}</dd></div><div><dt>Попытка сдачи</dt><dd>№ {current.attempt_number}</dd></div><div><dt>Дата и время сдачи</dt><dd>{formatDate(current.submitted_at)}</dd></div><div><dt>Стек / грейд</dt><dd>{[submissionStack, current.employee?.grade].filter(Boolean).join(' · ') || '—'}</dd></div></dl>
    <div className="ex-columns"><section className="ex-card"><div className="ex-heading"><h2>Отправленное решение</h2><span className="ex-muted ex-small">Попытка № {current.attempt_number}</span></div><div className="ex-answer"><strong>Ссылка на Merge Request</strong>{links.length ? links.map((link) => <p key={link}><a className="ex-link" href={link} target="_blank" rel="noreferrer">{link}</a></p>) : <p className="ex-muted">Ссылка не указана</p>}<hr /><strong>Комментарий сотрудника</strong><p className="ex-muted">{current.content || 'Комментарий не указан'}</p>{attachments.length > 0 && <><hr /><strong>Прикреплённые файлы</strong>{attachments.map((file) => <p key={file.id}><button className="ex-link" onClick={() => onOpenFile(file)}>{file.original_name}</button></p>)}</>}<Notice error>{fileError}</Notice></div><div className="ex-history"><h3>История попыток</h3>{current.past_attempts?.map((attempt) => <div className="ex-history-row" key={attempt.attempt}><strong>Попытка № {attempt.attempt}</strong><Status value={attempt.status} /><span className="ex-muted">{formatDate(attempt.reviewed_at)}</span>{attempt.comment && <p>{attempt.comment}</p>}</div>)}</div></section>
      <section className="ex-card"><h2>Решение по проверке</h2>{current.status === 'on_review' ? <form className="ex-form" onSubmit={onSubmit} style={{ marginTop: 20 }}><div className="ex-actions"><button type="button" className={`ex-button ${verdict === 'approved' ? 'is-accepted' : ''}`} aria-pressed={verdict === 'approved'} onClick={() => onVerdictChange('approved')}>Принять</button><button type="button" className={`ex-button ${verdict === 'returned' ? 'is-selected' : ''}`} aria-pressed={verdict === 'returned'} onClick={() => onVerdictChange('returned')}>Вернуть на доработку</button></div><label className="ex-field">Комментарий для сотрудника<textarea value={comment} onChange={(event) => onCommentChange(event.target.value)} required rows={5} placeholder="Опишите результат проверки и что нужно исправить" /></label><Notice error>{fileError}</Notice><div className="ex-form-footer"><button type="button" className="ex-button" onClick={onClose}>Отмена</button><button className="ex-button is-primary" disabled={isSaving}>{isSaving ? 'Сохраняем…' : 'Сохранить решение'}</button></div></form> : <><Notice>Работа уже проверена. Решение и комментарии сохранены в истории попыток.</Notice><button className="ex-button" onClick={onClose}>В очередь ревью</button></>}</section>
    </div>
  </div>;
}
