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

export default function ExpertPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'reviews' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStatus = searchParams.get('status');
  const statusFilter = ['returned', 'accepted'].includes(requestedStatus) ? requestedStatus : 'on_review';
  const submissionId = /^\d+$/.test(searchParams.get('submission') || '') ? Number(searchParams.get('submission')) : null;
  const [loading, setLoading] = useState(true);
  const [loadedStatus, setLoadedStatus] = useState(null);
  const [createdTasks, setCreatedTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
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
    getExpertSubmissionsApi(statusFilter)
      .then((result) => {
        if (active) {
          setSubmissions(result);
          setReviewsError('');
        }
      })
      .catch((requestError) => {
        if (active) { setReviewsError(requestError.message); setSubmissions([]); }
      })
      .finally(() => { if (active) { setLoading(false); setLoadedStatus(statusFilter); } });
    getSubmissionFilesApi()
      .then((result) => {
        if (active) setFiles(result);
      })
      .catch((requestError) => {
        if (active) setFilesError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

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
      setSubmissions((current) => current.filter((submission) => submission.id !== reviewId));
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
      pendingCount={statusFilter === 'on_review' ? reviews.length : 0}
      onLogout={handleLogout}
    >
        {page === 'profile' ? (
          <ExpertProfile user={user} pendingCount={statusFilter === 'on_review' ? reviews.length : '—'} />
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
            files={files}
            filesError={filesError}
            reviewsError={reviewsError}
            loading={loading || loadedStatus !== statusFilter}
            status={statusFilter}
            onStatusChange={(status) => setSearchParams(status === 'on_review' ? {} : { status })}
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
