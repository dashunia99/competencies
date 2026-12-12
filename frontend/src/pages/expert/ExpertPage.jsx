import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getExpertSubmissionsApi,
  getFileDownloadUrlApi,
  getSubmissionFilesApi,
  reviewSubmissionApi,
} from '../../api';
import AppLayout from '../../components/layout/AppLayout';
import ReviewModal from '../../features/submissions/ReviewModal';
import ProfilePage from '../employee/ProfilePage';
import { useAuth } from '../../context/useAuth';
import MatrixEditorPage from './MatrixEditorPage';
import ProgramsPage from './ProgramsPage';
import ReviewQueuePage from './ReviewQueuePage';

export default function ExpertPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'reviews' } = useParams();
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
    getExpertSubmissionsApi()
      .then((result) => {
        if (active) {
          setSubmissions(result);
          setReviewsError('');
        }
      })
      .catch((requestError) => {
        if (active) setReviewsError(requestError.message);
      });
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
  }, []);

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
    if (!selectedTask) return;

    setIsReviewing(true);
    setReviewFileError('');
    try {
      await reviewSubmissionApi(selectedTask.id, reviewVerdict, reviewComment);
      setSubmissions((current) => current.filter((submission) => submission.id !== selectedTask.id));
      setSelectedTask(null);
      setReviewComment('');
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

  return (
    <AppLayout
      user={user}
      role="Эксперт"
      activePage={page}
      pendingReviewCount={reviews.length}
      onNavigate={(targetPage) => navigate(`/expert/${targetPage}`)}
      onLogout={handleLogout}
    >
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-8">
        {page === 'profile' ? (
          <ProfilePage user={user} role="Эксперт" />
        ) : page === 'matrix-editor' ? (
          <MatrixEditorPage />
        ) : page === 'programs' ? (
          <ProgramsPage />
        ) : (
          <ReviewQueuePage
            reviews={reviews}
            files={files}
            filesError={filesError}
            reviewsError={reviewsError}
            onReview={(task) => {
              setReviewFileError('');
              setReviewComment('');
              setSelectedTask(task);
            }}
            onOpenFile={openFile}
          />
        )}
      </main>
      <ReviewModal
        task={selectedTask}
        verdict={reviewVerdict}
        comment={reviewComment}
        fileError={reviewFileError}
        onVerdictChange={setReviewVerdict}
        onCommentChange={setReviewComment}
        onOpenFile={openFile}
        onClose={() => setSelectedTask(null)}
        onSubmit={handleReview}
        isSaving={isReviewing}
      />
    </AppLayout>
  );
}
