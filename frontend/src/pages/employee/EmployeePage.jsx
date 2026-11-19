import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getMyOverviewApi, startAssignmentApi, submitTaskApi, uploadSubmissionFileApi } from '../../api';
import { useAuth } from '../../context/useAuth';
import AppLayout from '../../components/layout/AppLayout';
import { MATRICES } from '../../data/workspaceData';
import ProfilePage from './ProfilePage';
import MatrixPage from './MatrixPage';
import ProgramPage from './ProgramPage';
import TasksListPage from './TasksListPage';
import TaskDetailPage from './TaskDetailPage';
import TaskSubmissionPage from './TaskSubmissionPage';

const APP_INITIAL_TIME = Date.now();
const TASK_STATUS_PRIORITY = { returned: 0, needs_help: 1, in_progress: 2, not_started: 3, pending: 4, approved: 5 };
const createSubmissionId = () => Math.floor(Math.random() * 2_147_483_647) + 1;
const EMPLOYEE_TABS = ['profile', 'program', 'tasks', 'matrix', 'task_detail', 'task_submission'];
const TASK_STATUS = { accepted: 'approved', on_review: 'pending' };

function mapTaskStatus(status) {
  return TASK_STATUS[status] || status || 'not_started';
}

function mapOverviewTask(task, program, user) {
  const lastSubmission = task.last_submission;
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
    submissions: lastSubmission ? [{
      id: lastSubmission.id,
      attemptNumber: lastSubmission.attempt_number,
      authorFio: user.fio,
      date: lastSubmission.submitted_at
        ? new Date(lastSubmission.submitted_at).toLocaleString('ru-RU')
        : '',
      link: lastSubmission.link,
      links: lastSubmission.link ? lastSubmission.link.split('\n').filter(Boolean) : [],
      comment: lastSubmission.content,
      verdict: mapTaskStatus(lastSubmission.status),
      expertComment: lastSubmission.comment,
    }] : [],
  };
}

export default function EmployeePage() {
  const { user: authenticatedUser, logout } = useAuth();
  const navigate = useNavigate();
  const { page } = useParams();
  const [currentTimestamp, setCurrentTimestamp] = useState(APP_INITIAL_TIME);
  const [tasks, setTasks] = useState([]);
  const [assignedPrograms, setAssignedPrograms] = useState([]);
  const [overviewError, setOverviewError] = useState('');
  const [taskActionError, setTaskActionError] = useState('');
  const currentTab = EMPLOYEE_TABS.includes(page) ? page : 'profile';
  const setCurrentTab = (tab) => navigate(`/employee/${tab}`);

  // Состояние выбранного задания и экрана
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskFilter, setTaskFilter] = useState('all');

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
  const [submitComment, setSubmitComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const [activeSubmissionId, setActiveSubmissionId] = useState(null);
  const [taskReturnTab, setTaskReturnTab] = useState('program');

  const currentUser = authenticatedUser || { stack: null };

  useEffect(() => {
    let active = true;
    getMyOverviewApi()
      .then((overview) => {
        if (!active) return;
        const programs = (overview.programs || []).map((program, index) => ({
          ...program,
          index: index + 1,
        }));
        const profile = { ...(authenticatedUser || {}), ...overview.profile };
        setAssignedPrograms(programs);
        setTasks(programs.flatMap((program) => (
          program.items
            .filter((item) => item.type === 'task' && item.id != null)
            .map((task) => mapOverviewTask(task, program, profile))
        )));
        setOverviewError('');
      })
      .catch((requestError) => {
        if (active) setOverviewError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, [authenticatedUser]);

  useEffect(() => {
    const taskPageWithoutSelection = ['task_detail', 'task_submission'].includes(page) && !selectedTask;
    if (!page || !EMPLOYEE_TABS.includes(page) || taskPageWithoutSelection) {
      const fallbackTab = taskPageWithoutSelection ? 'tasks' : 'profile';
      navigate(`/employee/${fallbackTab}`, { replace: true });
    }
  }, [navigate, page, selectedTask]);

  useEffect(() => {
    const timerId = window.setInterval(() => setCurrentTimestamp(Date.now()), 60000);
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
    setSubmitComment('');
    if (selectedTask.status === 'returned') {
      const startedAt = new Date().toISOString();
      const resumedTask = { ...selectedTask, status: 'in_progress', startedAt, modifiedAt: startedAt };
      setSelectedTask(resumedTask);
      setTasks((previousTasks) => previousTasks.map((task) => task.id === selectedTask.id ? resumedTask : task));
    }
    setCurrentTab('task_submission');
  };

  // 2. СОТРУДНИК: Отправка домашки (сдача / пересдача)
  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    const links = submitLinks.map((link) => link.trim()).filter(Boolean);
    if (!submitComment.trim() && links.length === 0 && submitFiles.length === 0) {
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
        content: submitComment.trim() || undefined,
        link: links.length ? links.join('\n') : undefined,
        fileKey: uploadedFiles[0]?.file_key,
        fileKeys: uploadedFiles.map((file) => file.file_key),
      });

      const submittedAt = new Date().toISOString();
      const elapsedMinutes = selectedTask.startedAt
        ? Math.max(0, Math.round((Date.now() - new Date(selectedTask.startedAt).getTime()) / 60000))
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
        comment: submitComment.trim(),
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
      setSubmitComment('');
      setActiveSubmissionId(null);
      setCurrentTab('task_detail');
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

  const currentProgramData = assignedPrograms.find((program) => (
    program.name.toLowerCase().includes((currentUser.stack || '').toLowerCase())
    && program.items.some((item) => item.type === 'task')
  )) || assignedPrograms.find((program) => program.items.some((item) => item.type === 'task'));
  const currentProgramTasks = currentProgramData
    ? tasks.filter((task) => currentProgramData.items.some((item) => item.type === 'task' && item.id === task.id))
    : [];
  const currentProgram = currentProgramData ? {
    title: currentProgramData.name,
    themes: [{
      id: `program-${currentProgramData.id}`,
      title: currentProgramData.name,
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
          materials: task.materials,
        })),
      }],
    }],
  } : null;
  const employeeMatrix = currentUser.stack ? MATRICES[currentUser.stack] || [] : [];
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
      setTaskReturnTab('program');
      setSelectedTask(found);
      setCurrentTab('task_detail');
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
      return Math.max(0, Math.round((currentTimestamp - new Date(task.startedAt).getTime()) / 60000));
    }
    return null;
  };

  return (
    <AppLayout
      user={currentUser}
      role="Сотрудник"
      activePage={currentTab}
      onNavigate={(tab) => {
        if (['program', 'tasks', 'matrix'].includes(tab) && !currentUser.stack) {
          alert(tab === 'program' ? 'Программа пока не назначена администратором.' : 'Стек пока не назначен администратором.');
          return;
        }
        setCurrentTab(tab);
        if (tab !== 'task_detail' && tab !== 'task_submission') setSelectedTask(null);
      }}
      onLogout={handleLogout}
    >
      {/* ОСНОВНОЙ КОНТЕНТ */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-8 space-y-6">
        {overviewError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{overviewError}</p>}

        {/* ======================================================== */}
        {/* 1. ЛИЧНЫЙ КАБИНЕТ СОТРУДНИКА (ПО МАКЕТУ 02 И 02б)        */}
        {/* ======================================================== */}
        {currentTab === 'profile' && (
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
        )}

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

        {/* ======================================================== */}
        {/* 3. КАРТОЧКА ЗАДАНИЯ (ПО МАКЕТУ 05 И 05б)                 */}
        {/* ======================================================== */}
        {currentTab === 'task_detail' && selectedTask && (
          <div className="space-y-4">
            {taskActionError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{taskActionError}</p>}
            <TaskDetailPage
              task={selectedTask}
              returnTab={taskReturnTab}
              onBack={() => {
                setSelectedTask(null);
                setCurrentTab(taskReturnTab);
              }}
              onStart={handleStartTask}
              onBeginSubmission={handleBeginSubmission}
            />
          </div>
        )}

        {currentTab === 'task_submission' && selectedTask && (
          <TaskSubmissionPage
            task={selectedTask}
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
            onCancel={() => setCurrentTab('task_detail')}
          />
        )}

        {/* ======================================================== */}
        {/* 4. МОИ ЗАДАНИЯ (СПИСОК)                                   */}
        {/* ======================================================== */}
        {currentTab === 'tasks' && !selectedTask && (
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
              setTaskReturnTab('tasks');
              setSelectedTask(task);
              setCurrentTab('task_detail');
            }}
          />
        )}

        {/* ======================================================== */}
        {/* 5. МАТРИЦА КОМПЕТЕНЦИЙ (ПОЛНОЦЕННОЕ ДЕРЕВО НАВЫКОВ)       */}
        {/* ======================================================== */}
        {currentTab === 'matrix' && (
          <MatrixPage
            stack={currentUser.stack}
            grade={currentUser.grade}
            confirmedCount={confirmedCount}
            inProgressCount={inProgressCount}
            blocks={employeeMatrix}
          />
        )}

      </main>
    </AppLayout>
  );
}
