import { startTransition, useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getMatrixBlocksApi,
  getMatrixCompetenciesApi,
  getMyOverviewApi,
  getUserProgressApi,
  startAssignmentApi,
  submitTaskApi,
  uploadSubmissionFileApi,
} from '../../api';
import { useAuth } from '../../context/useAuth';
import AppLayout from '../../components/layout/AppLayout';
import ProfilePage from './ProfilePage';
import MatrixPage from './MatrixPage';
import ProgramPage from './ProgramPage';
import TasksListPage from './TasksListPage';
import TaskDetailPage from './TaskDetailPage';
import TaskSubmissionPage from './TaskSubmissionPage';
import LoadingState from '../../components/states/LoadingState';
import ErrorState from '../../components/states/ErrorState';
import TasksEmptyState from './TasksEmptyState';

const APP_INITIAL_TIME = Date.now();
const MINUTE_MS = 60_000;
const elapsedMinutesSince = (startedAt, timestamp) => Math.max(0, Math.round((timestamp - new Date(startedAt).getTime()) / MINUTE_MS));
const TASK_STATUS_PRIORITY = { returned: 0, needs_help: 1, in_progress: 2, not_started: 3, pending: 4, approved: 5 };
const createSubmissionId = () => Math.floor(Math.random() * 2_147_483_647) + 1;
const EMPLOYEE_TABS = ['profile', 'program', 'tasks', 'matrix', 'task_detail', 'task_submission'];
const TASK_STATUS = { accepted: 'approved', on_review: 'pending' };

function mapTaskStatus(status) {
  return TASK_STATUS[status] || status || 'not_started';
}

function mapOverviewTask(task, program, user) {
  const lastSubmission = task.last_submission;
  const submissionHistory = task.submissions?.length
    ? [...task.submissions].reverse()
    : lastSubmission ? [lastSubmission] : [];
  return {
    id: task.id,
    stack: user.stack,
    number: `${program.index}.${task.position}`,
    title: task.name,
    competency: task.competency || '—',
    planTime: '—',
    status: mapTaskStatus(task.status),
    attemptsUsed: task.attempts_used,
    maxAttempts: task.max_attempts,
    description: task.description || '',
    taskCondition: task.description || task.name,
    rules: 'Прикрепите файл или добавьте ссылку на результат.',
    materials: task.materials || [],
    startedAt: task.started_at,
    modifiedAt: lastSubmission?.submitted_at,
    submissions: submissionHistory.map((submission) => ({
      id: submission.id,
      attemptNumber: submission.attempt_number,
      authorFio: user.fio,
      date: submission.submitted_at
        ? new Date(submission.submitted_at).toLocaleString('ru-RU')
        : '',
      link: submission.link,
      links: submission.link ? submission.link.split('\n').filter(Boolean) : [],
      comment: submission.content,
      files: (submission.files || []).map((file) => ({
        id: file.id,
        name: file.original_name,
        size: file.size_bytes,
      })),
      verdict: mapTaskStatus(submission.status),
      expertComment: submission.comment,
      reviewerName: submission.reviewer_name || submission.expert_name || submission.reviewer?.fio,
      reviewerRole: submission.reviewer_role || submission.expert_role,
      reviewerEmail: submission.reviewer_email || submission.expert_email || submission.reviewer?.email,
      reviewedAt: submission.reviewed_at,
    })),
  };
}

function UnassignedSection({ title, children }) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8">
      <h1 className="font-[Manrope] text-[24px] font-bold text-[#191A1C]">{title}</h1>
      <p className="mt-3 text-sm text-[#7D8592]">{children}</p>
    </div>
  );
}

export default function EmployeePage() {
  const { user: authenticatedUser, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { page, taskId } = useParams();
  const [currentTimestamp, setCurrentTimestamp] = useState(APP_INITIAL_TIME);
  const [tasks, setTasks] = useState([]);
  const [assignedPrograms, setAssignedPrograms] = useState([]);
  const [overviewError, setOverviewError] = useState('');
  const [overviewLoaded, setOverviewLoaded] = useState(false);
  const [overviewRevision, setOverviewRevision] = useState(0);
  const retryOverview = () => {
    setOverviewError('');
    setOverviewLoaded(false);
    setOverviewRevision((revision) => revision + 1);
  };
  const [taskActionError, setTaskActionError] = useState('');
  const [matrixBlocks, setMatrixBlocks] = useState([]);
  const [matrixError, setMatrixError] = useState('');
  const [matrixLoading, setMatrixLoading] = useState(Boolean(authenticatedUser?.stack_id));
  const currentTab = EMPLOYEE_TABS.includes(page) ? page : 'profile';
  const setCurrentTab = (tab) => startTransition(() => {
    navigate(`/employee/${tab}`);
    if (!['task_detail', 'task_submission'].includes(tab)) setSelectedTask(null);
  });

  // Состояние выбранного задания и экрана
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskFilter, setTaskFilter] = useState('todo');

  // Аккордеон тем программы обучения (раскрыты/свернуты)
  const [expandedThemes, setExpandedThemes] = useState({
    'fl-t1': true,
    'fl-t2': true,
    'an-t1': true,
    'an-t2': true,
  });

  const toggleTheme = (themeId) => {
    setExpandedThemes((prev) => ({
      ...prev,
      [themeId]: !prev[themeId],
    }));
  };

  // Модальные окна
  const [submitLinks, setSubmitLinks] = useState(['']);
  const [submitFiles, setSubmitFiles] = useState([]);
  const [submitAnswer, setSubmitAnswer] = useState('');
  const [submitComment, setSubmitComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const [activeSubmissionId, setActiveSubmissionId] = useState(null);

  const currentUser = authenticatedUser || { stack: null };

  useEffect(() => {
    let active = true;
    const syncUser = () => {
      refreshUser().catch((requestError) => {
        if (active) setOverviewError(requestError.message);
      });
    };

    syncUser();
    window.addEventListener('focus', syncUser);
    return () => {
      active = false;
      window.removeEventListener('focus', syncUser);
    };
  }, [page, refreshUser]);

  useEffect(() => {
    let active = true;
    setOverviewLoaded(false);
    setOverviewError('');
    setAssignedPrograms([]);
    setTasks([]);
    setSelectedTask(null);
    getMyOverviewApi()
      .then((overview) => {
        if (!active) return;
        const programs = (overview.programs || []).map((program, index) => ({
          ...program,
          index: index + 1,
        }));
        const profile = { ...(authenticatedUser || {}), ...overview.profile };
        setAssignedPrograms(programs);
        const overviewTasks = programs.flatMap((program) => (
          program.items
            .filter((item) => item.type === 'task' && item.id != null)
            .map((task) => mapOverviewTask(task, program, profile))
        ));
        setTasks(overviewTasks);
        if (taskId) {
          setSelectedTask(overviewTasks.find((task) => task.id === Number(taskId)) || null);
        }
        setOverviewError('');
      })
      .catch((requestError) => {
        if (active) setOverviewError(requestError.message);
      })
      .finally(() => {
        if (active) setOverviewLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [authenticatedUser, taskId, overviewRevision]);

  useEffect(() => {
    const stackId = authenticatedUser?.stack_id;
    const userId = authenticatedUser?.id;
    let active = true;
    setMatrixBlocks([]);
    setMatrixError('');
    if (!stackId || !userId) {
      setMatrixLoading(false);
      return () => {
        active = false;
      };
    }

    setMatrixLoading(true);
    Promise.all([
      getMatrixBlocksApi(),
      getMatrixCompetenciesApi(stackId),
      getUserProgressApi(userId),
    ])
      .then(([blocks, competencies, progressRows]) => {
        if (!active) return;
        const progressByCompetency = new Map(
          progressRows.map((row) => [row.competency_id, row.status]),
        );
        const visibleBlockIds = new Set();
        const blocksById = new Map(blocks.map((block) => [block.id, block]));
        competencies.forEach((competency) => {
          let blockId = competency.block_id;
          while (blockId != null && !visibleBlockIds.has(blockId)) {
            visibleBlockIds.add(blockId);
            blockId = blocksById.get(blockId)?.parent_id;
          }
        });

        setMatrixBlocks(blocks
          .filter((block) => visibleBlockIds.has(block.id))
          .map((block) => ({
            ...block,
            competencies: competencies
              .filter((competency) => competency.block_id === block.id)
              .map((competency) => {
                const progress = progressByCompetency.get(competency.id);
                return {
                  ...competency,
                  grade: authenticatedUser.grade || '—',
                  status: progress === 'completed' ? 'confirmed' : progress || 'not_started',
                };
              }),
          })));
        setMatrixError('');
      })
      .catch((requestError) => {
        if (active) setMatrixError(requestError.message);
      })
      .finally(() => {
        if (active) setMatrixLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authenticatedUser?.id, authenticatedUser?.stack_id, authenticatedUser?.grade, overviewRevision]);

  useEffect(() => {
    const taskPageWithoutSelection = ['task_detail', 'task_submission'].includes(page)
      && (!taskId || (overviewLoaded && !selectedTask));
    if (!page || !EMPLOYEE_TABS.includes(page) || taskPageWithoutSelection) {
      const fallbackTab = taskPageWithoutSelection ? 'tasks' : 'profile';
      navigate(`/employee/${fallbackTab}`, { replace: true });
    }
  }, [navigate, overviewLoaded, page, selectedTask, taskId]);

  useEffect(() => {
    const timerId = window.setInterval(() => setCurrentTimestamp(Date.now()), MINUTE_MS);
    return () => window.clearInterval(timerId);
  }, []);

  const handleLogout = () => {
    setSelectedTask(null);
    logout();
    navigate('/login', { replace: true });
  };

  // Перевод задания в статус "В работе"
  const handleStartTask = async (taskId) => {
    setTaskActionError('');
    try {
      const started = await startAssignmentApi(taskId);
      const startedAt = started.started_at || new Date().toISOString();
      const updateTask = (task) => (
        task.id === taskId
          ? { ...task, status: 'in_progress', startedAt, modifiedAt: startedAt }
          : task
      );
      setTasks((previousTasks) => previousTasks.map(updateTask));
      setSelectedTask((previousTask) => previousTask ? updateTask(previousTask) : null);
    } catch (requestError) {
      setTaskActionError(requestError.message);
    }
  };

  const handleBeginSubmission = () => {
    if (!selectedTask) return;
    setSubmitError('');
    setActiveSubmissionId(createSubmissionId());
    setSubmitLinks(['']);
    setSubmitFiles([]);
    setSubmitAnswer('');
    setSubmitComment('');
    if (selectedTask.status === 'returned') {
      const startedAt = new Date().toISOString();
      const resumedTask = { ...selectedTask, status: 'in_progress', startedAt, modifiedAt: startedAt };
      setSelectedTask(resumedTask);
      setTasks((previousTasks) => previousTasks.map((task) => task.id === selectedTask.id ? resumedTask : task));
    }
    navigate(`/employee/task_submission/${selectedTask.id}`);
  };

  // 2. СОТРУДНИК: Отправка домашки (сдача / пересдача)
  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    const links = submitLinks.map((link) => link.trim()).filter(Boolean);
    const submissionContent = [submitAnswer.trim(), submitComment.trim()].filter(Boolean).join('\n\n');
    if (!submissionContent && links.length === 0 && submitFiles.length === 0) {
      setSubmitError('Добавьте текстовый ответ, ссылку или файл.');
      return;
    }

    setSubmitError('');
    setIsSubmittingTask(true);
    try {
      const submissionId = activeSubmissionId || createSubmissionId();
      const uploadedFiles = [];
      for (const file of submitFiles) {
        if (file.file_key) {
          uploadedFiles.push(file);
          continue;
        }

        const uploaded = await uploadSubmissionFileApi(file, submissionId);
        const attachedFile = {
          ...uploaded,
          name: uploaded.filename,
          original_name: uploaded.filename,
          size: uploaded.size_bytes ?? file.size,
        };
        uploadedFiles.push(attachedFile);
        setSubmitFiles((files) => files.map((item) => item === file ? attachedFile : item));
      }

      const submission = await submitTaskApi(selectedTask.id, {
        content: submissionContent || undefined,
        link: links.length ? links.join('\n') : undefined,
        fileKey: uploadedFiles[0]?.file_key,
        fileKeys: uploadedFiles.map((file) => file.file_key),
      });

      const submittedAt = new Date().toISOString();
      const elapsedMinutes = selectedTask.startedAt
        ? elapsedMinutesSince(selectedTask.startedAt, Date.now())
        : 0;
      const actualMinutes = (selectedTask.actualMinutes || 0) + elapsedMinutes;
      const newSub = {
        id: submission.submission_id,
        attemptNumber: selectedTask.attemptsUsed + 1,
        authorFio: currentUser.fio,
        date: 'Сегодня, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        links,
        files: uploadedFiles.map((file) => ({
          id: file.file_id,
          name: file.filename || file.name,
          size: file.size_bytes ?? file.size,
        })),
        comment: submissionContent,
        verdict: 'pending',
        expertComment: ''
      };

      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === selectedTask.id) {
            const updated = {
              ...t,
              status: 'pending',
              attemptsUsed: t.attemptsUsed + 1,
              actualMinutes,
              modifiedAt: submittedAt,
              submissions: [newSub, ...(t.submissions || [])]
            };
            setSelectedTask(updated);
            return updated;
          }
          return t;
        })
      );

      setSubmitLinks(['']);
      setSubmitFiles([]);
      setSubmitAnswer('');
      setSubmitComment('');
      setActiveSubmissionId(null);
      navigate(`/employee/task_detail/${selectedTask.id}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmittingTask(false);
    }
  };

  const handleSubmissionFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    const submissionId = activeSubmissionId || createSubmissionId();
    if (!activeSubmissionId) setActiveSubmissionId(submissionId);
    setSubmitError('');
    setIsUploadingFiles(true);

    const uploadedFiles = [];
    const uploadErrors = [];
    for (const file of files) {
      try {
        const uploaded = await uploadSubmissionFileApi(file, submissionId, 'submission');
        uploadedFiles.push({
          ...uploaded,
          name: uploaded.filename,
          original_name: uploaded.filename,
          size: uploaded.size_bytes,
        });
      } catch (error) {
        uploadErrors.push(`${file.name}: ${error.message}`);
      }
    }

    if (uploadedFiles.length > 0) {
      setSubmitFiles((currentFiles) => [...currentFiles, ...uploadedFiles]);
    }
    if (uploadErrors.length > 0) {
      setSubmitError(uploadErrors.join(' '));
    }
    setIsUploadingFiles(false);
  };

  const currentProgramData = currentUser.stack_id == null
    ? null
    : assignedPrograms.find((program) => (
      Number(program.stack_id) === Number(currentUser.stack_id)
      && program.items.some((item) => item.type === 'task')
    ));
  const currentProgramTasks = currentProgramData
    ? tasks.filter((task) => currentProgramData.items.some((item) => item.type === 'task' && item.id === task.id))
    : [];
  const currentProgramTitle = currentProgramData
    ? `Программа обучения ${currentUser.stack || currentProgramData.name}`
    : '';
  const currentProgram = currentProgramData ? {
    title: currentProgramTitle,
    themes: [{
      id: `program-${currentProgramData.id}`,
      title: currentProgramTitle,
      subthemes: [{
        id: `program-${currentProgramData.id}-tasks`,
        number: '1',
        title: 'Практические задания',
        status: '',
        planTime: '—',
        sections: currentProgramTasks.map((task) => ({
          id: task.id,
          taskId: task.id,
          number: task.number,
          title: task.title,
          competency: task.competency,
          status: task.status,
          planTime: task.planTime,
          materials: task.materials,
        })),
      }],
    }],
  } : null;
  const employeeMatrix = matrixBlocks;
  const employeeTasks = currentProgramTasks;

  // Динамический подсчет статистики по матрице
  const allCompetencies = employeeMatrix.flatMap((block) => block.competencies || []);
  const confirmedCount = allCompetencies.filter((c) => c.status === 'confirmed').length;
  const inProgressCount = allCompetencies.filter((c) => c.status === 'in_progress').length;
  const notStartedCount = allCompetencies.filter((c) => c.status === 'not_started').length;
  const completedTasksCount = employeeTasks.filter((t) => t.status === 'approved').length;
  const totalTasksCount = employeeTasks.length;

  // Фильтрация в табе "Мои задания"
  const filteredTasks = employeeTasks.filter((t) => {
    if (taskFilter === 'all') return true;
    if (taskFilter === 'todo') return ['not_started', 'in_progress'].includes(t.status);
    if (taskFilter === 'in_progress') return t.status === 'in_progress';
    if (taskFilter === 'pending') return t.status === 'pending';
    if (taskFilter === 'approved') return t.status === 'approved';
    if (taskFilter === 'returned') return t.status === 'returned';
    if (taskFilter === 'needs_help') return t.status === 'needs_help';
    return true;
  }).sort((a, b) => TASK_STATUS_PRIORITY[a.status] - TASK_STATUS_PRIORITY[b.status]);
  const taskStatusCounts = {
    todo: employeeTasks.filter((task) => ['not_started', 'in_progress'].includes(task.status)).length,
    returned: employeeTasks.filter((task) => task.status === 'returned').length,
    needsHelp: employeeTasks.filter((task) => task.status === 'needs_help').length,
    pending: employeeTasks.filter((task) => task.status === 'pending').length,
    approved: employeeTasks.filter((task) => task.status === 'approved').length,
  };

  const openTaskFromSection = (taskId) => {
    const found = tasks.find((t) => t.id === taskId);
    if (found) {
      setSelectedTask(found);
      navigate(`/employee/task_detail/${taskId}`);
    }
  };

  const formatTaskTime = (minutes) => {
    if (minutes == null) return '—';
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes ? `${hours} ч ${remainingMinutes} мин` : `${hours} ч`;
  };

  const formatModifiedDate = (date, fallback) => {
    if (!date) return fallback || '—';
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return fallback || '—';
    return parsedDate.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  };

  const getTaskActualMinutes = (task) => {
    if (task.actualMinutes != null) return task.actualMinutes;
    if (task.status === 'in_progress' && task.startedAt) {
      return elapsedMinutesSince(task.startedAt, currentTimestamp);
    }
    return null;
  };

  return (
    <AppLayout
      user={currentUser}
      role="Сотрудник"
      activePage={currentTab}
      onNavigate={setCurrentTab}
      onLogout={handleLogout}
    >
      {/* ОСНОВНОЙ КОНТЕНТ */}
      <main className={currentTab === 'profile'
        ? 'mt-[56px] ml-[32px] mr-[48px] flex-1'
        : currentTab === 'matrix'
          ? 'mt-[24px] ml-[32px] mr-[32px] flex-1'
          : currentTab === 'program'
            ? 'mx-auto mt-[40px] w-full max-w-[1350px] flex-1 px-4 pb-10'
            : currentTab === 'tasks'
              ? 'mx-auto mt-[40px] w-full max-w-[1360px] flex-1 px-4 pb-10'
              : currentTab === 'task_detail'
                ? 'mx-auto mt-[32px] w-full max-w-[1060px] flex-1 px-4 pb-10'
                : currentTab === 'task_submission'
                  ? 'mx-[20px] mt-[40px] flex-1 pb-10'
            : 'flex-1 max-w-6xl w-full mx-auto p-8 space-y-6'}>
        {currentTab === 'profile' ? (
          <ProfilePage
            user={currentUser}
            role="Сотрудник"
            program={currentProgram}
            completedTasks={completedTasksCount}
            totalTasks={totalTasksCount}
            confirmedCount={confirmedCount}
            inProgressCount={inProgressCount}
            notStartedCount={notStartedCount}
            onNavigate={setCurrentTab}
          />
        ) : currentTab === 'tasks' && currentUser.stack_id == null ? (
          <TasksEmptyState />
        ) : currentTab === 'program' && currentUser.stack_id == null ? (
          <UnassignedSection title="Программа обучения">
            Программа с практическими заданиями пока не назначена. Обратитесь к администратору.
          </UnassignedSection>
        ) : currentTab === 'matrix' && currentUser.stack_id == null ? (
          <UnassignedSection title="Матрица компетенций">
            Матрица компетенций пока не назначена. Обратитесь к администратору, чтобы вам назначили направление.
          </UnassignedSection>
        ) : overviewError ? (
          <ErrorState onRetry={retryOverview} />
        ) : !overviewLoaded ? (
          <LoadingState />
        ) : <>

        {/* ======================================================== */}
        {/* 2. ПРОГРАММА ОБУЧЕНИЯ (АККОРДЕОН В ТОЧНОСТИ ПО МАКЕТУ 03) */}
        {/* ======================================================== */}
        {currentTab === 'program' && currentProgram && (
          <ProgramPage
            program={currentProgram}
            stack={currentUser.stack}
            expandedThemes={expandedThemes}
            onToggleTheme={toggleTheme}
            onNavigate={setCurrentTab}
            onOpenTask={openTaskFromSection}
          />
        )}
        {currentTab === 'program' && !currentProgram && (
          <UnassignedSection title="Программа обучения">
            Программа с практическими заданиями пока не назначена. Обратитесь к администратору.
          </UnassignedSection>
        )}

        {/* ======================================================== */}
        {/* 3. КАРТОЧКА ЗАДАНИЯ (ПО МАКЕТУ 05 И 05б)                 */}
        {/* ======================================================== */}
        {currentTab === 'task_detail' && selectedTask && (
          <div className="space-y-4">
            {taskActionError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{taskActionError}</p>}
            <TaskDetailPage
              task={selectedTask}
              relatedTasks={employeeTasks}
              onSelectTask={(task) => {
                setSelectedTask(task);
                navigate(`/employee/task_detail/${task.id}`);
              }}
              onBack={() => {
                setCurrentTab('tasks');
              }}
              onBackToProgram={() => {
                setCurrentTab('program');
              }}
              onStart={handleStartTask}
              onBeginSubmission={handleBeginSubmission}
            />
          </div>
        )}

        {currentTab === 'task_submission' && selectedTask && (
          <TaskSubmissionPage
            task={selectedTask}
            answer={submitAnswer}
            onAnswerChange={setSubmitAnswer}
            comment={submitComment}
            onCommentChange={setSubmitComment}
            links={submitLinks}
            onLinkChange={(index, value) => setSubmitLinks((links) => links.map((link, itemIndex) => itemIndex === index ? value : link))}
            onAddLink={() => setSubmitLinks((links) => [...links, ''])}
            onRemoveLink={(index) => setSubmitLinks((links) => links.filter((_, itemIndex) => itemIndex !== index))}
            files={submitFiles}
            onFilesChange={handleSubmissionFilesSelected}
            onFileRemove={(index) => setSubmitFiles((files) => files.filter((_, itemIndex) => itemIndex !== index))}
            isUploading={isUploadingFiles}
            isSubmitting={isSubmittingTask}
            error={submitError}
            onSubmit={handleSubmitTask}
            onCancel={() => navigate(`/employee/task_detail/${selectedTask.id}`)}
          />
        )}

        {/* ======================================================== */}
        {/* 4. МОИ ЗАДАНИЯ (СПИСОК)                                   */}
        {/* ======================================================== */}
        {currentTab === 'tasks' && !selectedTask && (employeeTasks.length === 0 ? <TasksEmptyState /> : (
          <TasksListPage
            stack={currentUser.stack}
            filter={taskFilter}
            onFilterChange={setTaskFilter}
            counts={taskStatusCounts}
            tasks={filteredTasks}
            formatTaskTime={formatTaskTime}
            getTaskActualMinutes={getTaskActualMinutes}
            formatModifiedDate={formatModifiedDate}
            onOpenTask={(task) => {
              setSelectedTask(task);
              navigate(`/employee/task_detail/${task.id}`);
            }}
          />
        ))}

        {/* ======================================================== */}
        {/* 5. МАТРИЦА КОМПЕТЕНЦИЙ (ПОЛНОЦЕННОЕ ДЕРЕВО НАВЫКОВ)       */}
        {/* ======================================================== */}
        {currentTab === 'matrix' && (
          <div className="space-y-4">
            {matrixError ? (
              <ErrorState onRetry={retryOverview} />
            ) : matrixLoading ? (
              <LoadingState description="Загружаем матрицу компетенций…" />
            ) : (
              <MatrixPage
                stack={currentUser.stack}
                grade={currentUser.grade}
                confirmedCount={confirmedCount}
                inProgressCount={inProgressCount}
                blocks={employeeMatrix}
              />
            )}
          </div>
        )}
        </>}

      </main>
    </AppLayout>
  );
}
