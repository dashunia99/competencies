import { useState } from 'react';
import { formatDate, initials } from './expertApi';
import { Notice, Status } from './ExpertUi';

export default function ExpertReviewQueue({ reviews, files, filesError, reviewsError, loading, status, onStatusChange, onReview, onOpenFile }) {
  const [query, setQuery] = useState('');
  const [stack, setStack] = useState('');
  const stacks = [...new Set(reviews.map((task) => task.stack).filter((value) => value && value !== '—'))];
  const filtered = reviews.filter((task) => (!stack || task.stack === stack) && `${task.title} ${task.submissions?.[0]?.authorFio}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="ex-review-queue">
    <header><h1>Очередь ревью</h1><p className="ex-subtitle">Практические работы сотрудников, ожидающие технической проверки</p></header>
    <div className="ex-stats">
      <button className="ex-stat" aria-pressed={status === 'on_review'} onClick={() => onStatusChange('on_review')}><strong>{status === 'on_review' && !loading ? reviews.length : '—'}</strong><span>На проверке</span></button>
      <button className="ex-stat" aria-pressed={status === 'returned'} onClick={() => onStatusChange('returned')}><strong>{status === 'returned' && !loading ? reviews.length : '—'}</strong><span>Возвращено</span></button>
      <button className="ex-stat" aria-pressed={status === 'accepted'} onClick={() => onStatusChange('accepted')}><strong>{status === 'accepted' && !loading ? reviews.length : '—'}</strong><span>Принято</span></button>
      <div className="ex-stat"><strong>{filesError ? '—' : files.length}</strong><span>Файлы решений</span></div>
    </div>

    <div className="ex-toolbar"><div className="ex-tabs"><button className={`ex-tab ${!stack ? 'is-active' : ''}`} onClick={() => setStack('')}>Все стеки ({reviews.length})</button>{stacks.map((value) => <button key={value} className={`ex-tab ${stack === value ? 'is-active' : ''}`} onClick={() => setStack(value)}>{value} ({reviews.filter((task) => task.stack === value).length})</button>)}</div><input aria-label="Поиск по сотруднику или заданию" className="ex-input ex-search" placeholder="Поиск по сотруднику или заданию…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
    <Notice error>{reviewsError}</Notice>
    {loading ? <p role="status" className="ex-empty">Загружаем работы…</p> : filtered.length ? <div className="ex-table-wrap"><table className="ex-table"><thead><tr><th>Сотрудник</th><th>Задание и тема</th><th>Статус</th><th>Попытка</th><th>Сдано</th><th><span className="sr-only">Действие</span></th></tr></thead><tbody>{filtered.map((task) => <tr key={task.id}>
      <td><div className="ex-person"><span className="ex-avatar">{initials(task.submissions?.[0]?.authorFio)}</span><div><strong>{task.submissions?.[0]?.authorFio || 'Сотрудник'}</strong><small>{task.stack}</small></div></div></td><td><strong>{task.title}</strong><small className="ex-queue-topic ex-muted">{task.stack}</small></td><td><Status value={status} /></td><td>№ {task.attemptsUsed}</td><td className="ex-muted">{formatDate(task.submittedAt, true)}</td><td><button className={`ex-button ${status === 'on_review' ? 'is-primary' : ''}`} onClick={() => onReview(task)}>{status === 'on_review' ? 'Проверить' : 'Открыть'}</button></td>
    </tr>)}</tbody></table></div> : !reviewsError && <p className="ex-empty">{query || stack ? 'По вашему запросу работ не найдено.' : 'В этой очереди пока нет работ.'}</p>}
    <details style={{ marginTop: 32 }}><summary>Файлы из сдач ({files.length})</summary><Notice error>{filesError}</Notice><div className="ex-table-wrap"><table className="ex-table"><thead><tr><th>Сотрудник</th><th>Файл</th><th>Загружен</th><th>Действие</th></tr></thead><tbody>{files.map((file) => <tr key={file.id}><td>{file.uploaded_by}</td><td>{file.original_name}</td><td>{formatDate(file.uploaded_at)}</td><td><button className="ex-button" onClick={() => onOpenFile(file)}>Открыть</button></td></tr>)}</tbody></table></div>{!files.length && <p className="ex-muted">Загруженных файлов пока нет.</p>}</details>
  </div>;
}
