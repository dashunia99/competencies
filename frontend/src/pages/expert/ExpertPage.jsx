import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  getExpertSubmissionsApi,
  getFileDownloadUrlApi,
  getSubmissionFilesApi,
  reviewSubmissionApi,
} from '../../api';
import { useAuth } from '../../context/useAuth';
import MatrixEditorPage from './MatrixEditorPage';
import ExpertShell from './workspace/ExpertShell';
import ExpertProfile from './workspace/ExpertProfile';
import ExpertReviewQueue from './workspace/ExpertReviewQueue';
import ExpertReviewDetail from './workspace/ExpertReviewDetail';
import ExpertPrograms from './workspace/ExpertPrograms';
import ExpertMatrix from './workspace/ExpertMatrix';
import ExpertTaskBank from './workspace/ExpertTaskBank';

const REVIEW_STATUSES = ['on_review', 'returned', 'accepted'];
const REVIEW_STATUS_LABELS = { on_review: 'На проверке', returned: 'Возвращено', accepted: 'Принято' };

export default function ExpertPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'reviews' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const statusFilter = ['returned', 'accepted'].includes(requestedStatus) ? requestedStatus : 'on_review';
  const submissionId = /^\d+$/.test(searchParams.get('submission') || '') ? Number(searchParams.get('submission')) : null;
  const [loading, setLoading] = useState(true);
  const [reviewRevision, setReviewRevision] = useState(0);
  const [createdTasks, setCreatedTasks] = useState([]);
  const [submissionsByStatus, setSubmissionsByStatus] = useState({ on_review: [], returned: [], accepted: [] });
  const submissions = submissionsByStatus[statusFilter];
  const reviewCounts = Object.fromEntries(REVIEW_STATUSES.map((status) => [status, submissionsByStatus[status].length]));
  const [reviewsError, setReviewsError] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const [files, setFiles] = useState([]);
  const [filesError, setFilesError] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [reviewVerdict, setReviewVerdict] = useState('approved');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFileError, setReviewFileError] = useState('');
  const reviews = submissions.map((submission) => {
    const submissionFiles = files
      .filter((file) => file.submission_id === submission.id)
      .map((file) => ({ id: file.id, name: file.original_name }));
    return {
      id: submission.id,
      taskId: submission.task_id,
      title: submission.task_name,
      stack: submission.stack,
      stackId: submission.stack_id,
      attemptsUsed: submission.attempt_number,
      submittedAt: submission.submitted_at,
      submissions: [{
        id: submission.id,
        authorFio: submission.employee_fio,
        attemptNumber: submission.attempt_number,
        link: submission.link,
        links: submission.link ? submission.link.split('\n').filter(Boolean) : [],
        comment: submission.content,
        files: submissionFiles,
      }],
    };
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled(REVIEW_STATUSES.map((status) => getExpertSubmissionsApi(status)))
      .then((results) => {
        if (!active) return;
        setSubmissionsByStatus((current) => {
          const next = { ...current };
          results.forEach((result, index) => {
            if (result.status === 'fulfilled') next[REVIEW_STATUSES[index]] = result.value;
          });
          return next;
        });
        setReviewsError(results.flatMap((result, index) => result.status === 'rejected'
          ? [`Не удалось обновить «${REVIEW_STATUS_LABELS[REVIEW_STATUSES[index]]}»: ${result.reason?.message || 'ошибка загрузки'}. Показаны последние доступные данные.`]
          : []).join(' '));
        setLoading(false);
      });
    return () => { active = false; };
  }, [reviewRevision, statusFilter]);

  useEffect(() => {
    let active = true;
    getSubmissionFilesApi()
      .then((result) => {
        if (active) { setFiles(result); setFilesError(''); }
      })
      .catch((requestError) => {
        if (active) setFilesError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [reviewRevision, statusFilter]);

  const openFile = async (file) => {
    const fileWindow = window.open('about:blank', '_blank');
    if (!fileWindow) {
      setReviewFileError('Разрешите всплывающие окна, чтобы открыть файл.');
      setFilesError('Разрешите всплывающие окна, чтобы открыть файл.');
      return;
    }

    try {
      const { download_url: downloadUrl } = await getFileDownloadUrlApi(file.id);
      fileWindow.location.href = downloadUrl;
      setReviewFileError('');
      setFilesError('');
    } catch (requestError) {
      fileWindow.close();
      setReviewFileError(requestError.message);
      setFilesError(requestError.message);
    }
  };

  const handleReview = async (event) => {
    event.preventDefault();
    const reviewId = submissionId || selectedTask?.id;
    if (!reviewId) return;

    setIsReviewing(true);
    setReviewFileError('');
    try {
      await reviewSubmissionApi(reviewId, reviewVerdict, reviewComment);
      setLoading(true);
      setReviewRevision((current) => current + 1);
      setSelectedTask(null);
      setReviewComment('');
      setSearchParams(statusFilter === 'on_review' ? {} : { status: statusFilter });
    } catch (requestError) {
      setReviewFileError(requestError.message);
    } finally {
      setIsReviewing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const closeReview = () => {
    setSelectedTask(null);
    setReviewFileError('');
    setSearchParams(statusFilter === 'on_review' ? {} : { status: statusFilter });
  };

  return (
    <ExpertShell
      user={user}
      page={page}
      pendingCount={reviewCounts.on_review}
      onLogout={handleLogout}
    >
        {page === 'profile' ? (
          <ExpertProfile user={user} pendingCount={reviewCounts.on_review} />
        ) : page === 'matrix-editor' ? (
          <MatrixEditorPage />
        ) : page === 'matrix' ? (
          <ExpertMatrix />
        ) : page === 'programs' ? (
          <ExpertPrograms createdTasks={createdTasks} />
        ) : page === 'tasks' ? (
          <ExpertTaskBank createdTasks={createdTasks} onCreated={(task) => setCreatedTasks((current) => [...current, task])} />
        ) : submissionId ? (
          <ExpertReviewDetail
            key={submissionId}
            submissionId={submissionId}
            files={files}
            verdict={reviewVerdict}
            comment={reviewComment}
            fileError={reviewFileError || filesError}
            onVerdictChange={setReviewVerdict}
            onCommentChange={setReviewComment}
            onOpenFile={openFile}
            onClose={closeReview}
            onSubmit={handleReview}
            isSaving={isReviewing}
          />
        ) : (
          <ExpertReviewQueue
            reviews={reviews}
            counts={reviewCounts}
            files={files}
            filesError={filesError}
            reviewsError={reviewsError}
            loading={loading}
            status={statusFilter}
            onStatusChange={(status) => {
              if (status !== statusFilter) setLoading(true);
              setSearchParams(status === 'on_review' ? {} : { status });
            }}
            onReview={(task) => {
              setReviewFileError('');
              setReviewComment('');
              setReviewVerdict('approved');
              setSelectedTask(task);
              setSearchParams({ submission: task.id, ...(statusFilter === 'on_review' ? {} : { status: statusFilter }) });
            }}
            onOpenFile={openFile}
          />
        )}
    </ExpertShell>
  );
}
