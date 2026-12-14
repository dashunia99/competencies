import { Link } from 'react-router-dom';
import ProfilePage from '../../employee/ProfilePage';

export default function ExpertProfile({ user, pendingCount }) {
  return <div className="ex-stack"><header><h1>Кабинет эксперта</h1><p className="ex-subtitle">Проверка работ и управление обучением сотрудников</p></header><ProfilePage user={user} role="Эксперт" /><div className="ex-program-grid">{[['reviews', 'Очередь ревью', `Ожидают проверки: ${pendingCount}`], ['matrix', 'Матрицы компетенций', 'Структура разделов и навыков'], ['programs', 'Программы обучения', 'Состав и порядок прохождения'], ['tasks', 'Банк заданий', 'Практические задания и критерии приёмки']].map(([path, title, description]) => <section key={path} className="ex-card"><h2>{title}</h2><p className="ex-subtitle">{description}</p><Link className="ex-button" style={{ marginTop: 20 }} to={`/expert/${path}`}>Открыть →</Link></section>)}</div></div>;
}
