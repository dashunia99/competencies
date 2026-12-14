import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  apiFetch,
  assignExpertToUserApi,
  assignProgramToUserApi,
  blockUserApi,
  createUserApi,
  getProgramsApi,
  getStacksApi,
  getUsersApi,
  unblockUserApi,
  updateUserProfileApi,
} from '../../api';
import AppLayout from '../../components/layout/AppLayout';
import AssignProgramModal from '../../features/users/AssignProgramModal';
import ChangeStackModal from '../../features/users/ChangeStackModal';
import ConfirmUserStatusModal from '../../features/users/ConfirmUserStatusModal';
import CreateUserModal from '../../features/users/CreateUserModal';
import ProfilePage from '../employee/ProfilePage';
import { useAuth } from '../../context/useAuth';
import UsersPage from './UsersPage';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'users', userId } = useParams();
  const [users, setUsers] = useState([]);
  const [stackOptions, setStackOptions] = useState([]);
  const [gradeOptions, setGradeOptions] = useState([]);
  const [programOptions, setProgramOptions] = useState([]);
  const [assignedPrograms, setAssignedPrograms] = useState([]);
  const [assignedProgramsForUser, setAssignedProgramsForUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);
  const [createUserError, setCreateUserError] = useState('');
  const [programTargetUser, setProgramTargetUser] = useState(null);
  const [selectedProgramId, setSelectedProgramId] = useState('');
  const [programError, setProgramError] = useState('');
  const [isSavingProgram, setIsSavingProgram] = useState(false);
  const [activeActionUserId, setActiveActionUserId] = useState(null);
  const [statusConfirmationUser, setStatusConfirmationUser] = useState(null);
  const [statusConfirmationError, setStatusConfirmationError] = useState('');
  const [expertActionUserId, setExpertActionUserId] = useState(null);
  const [expertAssignmentError, setExpertAssignmentError] = useState('');
  const [targetUser, setTargetUser] = useState(null);
  const [isChangeStackModalOpen, setIsChangeStackModalOpen] = useState(false);
  const [selectedStackId, setSelectedStackId] = useState('');
  const [stackSaveError, setStackSaveError] = useState('');
  const [isSavingStack, setIsSavingStack] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const selectedUser = users.find((item) => String(item.id) === String(userId));
  const userProgramsPath = userId ? `/users/${encodeURIComponent(userId)}/programs` : '';

  useEffect(() => {
    let active = true;
    const usersRequest = getUsersApi()
      .then((apiUsers) => {
        if (active) {
          setUsers(apiUsers.map((item) => ({
            ...item,
            startDate: item.start_date
              ? new Date(`${item.start_date}T00:00:00`).toLocaleDateString('ru-RU')
              : '—',
            stack: item.stack || null,
            grade: item.grade || '—',
          })));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    const stacksRequest = getStacksApi()
      .then((stacks) => {
        if (!active) return;
        setStackOptions(stacks);
        setSelectedStackId((currentId) => currentId || stacks[0]?.id || '');
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    const programsRequest = getProgramsApi()
      .then((programs) => {
        if (active) setProgramOptions(programs);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    const gradesRequest = apiFetch('/grades')
      .then((grades) => {
        if (active) setGradeOptions(grades);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    Promise.all([usersRequest, stacksRequest, programsRequest, gradesRequest])
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!userProgramsPath) {
      return () => {
        active = false;
      };
    }

    apiFetch(userProgramsPath)
      .then((programs) => {
        if (active) {
          setAssignedPrograms(programs);
          setAssignedProgramsForUser(userProgramsPath.split('/')[2]);
        }
      })
      .catch((requestError) => {
        if (active) setProfileError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, [userProgramsPath]);

  const handleSaveStack = async (event) => {
    event.preventDefault();
    if (!targetUser) return;

    const stack = stackOptions.find((item) => item.id === Number(selectedStackId));
    if (!stack) {
      setStackSaveError('Выберите направление из списка.');
      return;
    }

    setIsSavingStack(true);
    setStackSaveError('');
    try {
      const updatedUser = await updateUserProfileApi(targetUser.id, { stack_id: stack.id });
      setUsers((previousUsers) => previousUsers.map((currentUser) => (
        currentUser.id === updatedUser.id
          ? {
              ...currentUser,
              ...updatedUser,
              stack_id: updatedUser.stack_id,
              stack: updatedUser.stack || null,
              grade: updatedUser.grade || '—',
            }
          : currentUser
      )));
      setIsChangeStackModalOpen(false);
      setTargetUser(null);
    } catch (requestError) {
      setStackSaveError(requestError.message);
    } finally {
      setIsSavingStack(false);
    }
  };

  const requestUserStatusChange = (targetUser) => {
    setStatusConfirmationError('');
    setStatusConfirmationUser(targetUser);
  };

  const confirmUserStatusChange = async () => {
    if (!statusConfirmationUser) return;
    const targetUser = statusConfirmationUser;
    setActiveActionUserId(targetUser.id);
    setStatusConfirmationError('');
    try {
      const updatedUser = targetUser.is_active
        ? await blockUserApi(targetUser.id)
        : await unblockUserApi(targetUser.id);
      setUsers((currentUsers) => currentUsers.map((item) => (
        item.id === updatedUser.id ? { ...item, ...updatedUser } : item
      )));
      setStatusConfirmationUser(null);
    } catch (requestError) {
      setStatusConfirmationError(requestError.message);
    } finally {
      setActiveActionUserId(null);
    }
  };

  const handleCreateUser = async (newUser) => {
    setIsSavingUser(true);
    setCreateUserError('');
    try {
      const createdUser = await createUserApi(newUser);
      setUsers((currentUsers) => [...currentUsers, {
        ...createdUser,
        startDate: createdUser.start_date
          ? new Date(`${createdUser.start_date}T00:00:00`).toLocaleDateString('ru-RU')
          : '—',
        stack: createdUser.stack || null,
        grade: createdUser.grade || '—',
      }]);
      setIsCreateUserModalOpen(false);
    } catch (requestError) {
      setCreateUserError(requestError.message);
    } finally {
      setIsSavingUser(false);
    }
  };

  const handleSaveProfile = async (updates) => {
    if (!selectedUser) return;
    setIsSavingProfile(true);
    setProfileError('');
    try {
      const updatedUser = await updateUserProfileApi(selectedUser.id, updates);
      const grade = gradeOptions.find((item) => item.id === Number(updates.grade_id))?.name;
      setUsers((currentUsers) => currentUsers.map((currentUser) => (
        currentUser.id === updatedUser.id
          ? {
              ...currentUser,
              ...updatedUser,
              stack: updatedUser.stack || null,
              grade: grade || updatedUser.grade || '—',
              startDate: updatedUser.start_date
                ? new Date(`${updatedUser.start_date}T00:00:00`).toLocaleDateString('ru-RU')
                : '—',
            }
          : currentUser
      )));
    } catch (requestError) {
      setProfileError(requestError.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleAssignExpert = async (employeeId, expertId) => {
    setExpertActionUserId(employeeId);
    setExpertAssignmentError('');
    try {
      const updatedUser = await assignExpertToUserApi(employeeId, expertId);
      setUsers((currentUsers) => currentUsers.map((currentUser) => (
        currentUser.id === updatedUser.id
          ? { ...currentUser, ...updatedUser }
          : currentUser
      )));
    } catch (requestError) {
      setExpertAssignmentError(requestError.message);
    } finally {
      setExpertActionUserId(null);
    }
  };

  const handleAssignProgram = async (event) => {
    event.preventDefault();
    if (!programTargetUser || !selectedProgramId) return;

    setIsSavingProgram(true);
    setProgramError('');
    try {
      await assignProgramToUserApi(programTargetUser.id, Number(selectedProgramId));
      const assignedProgram = programOptions.find((item) => item.id === Number(selectedProgramId));
      if (assignedProgram && String(programTargetUser.id) === String(userId)) {
        setAssignedPrograms((current) => current.some((item) => item.id === assignedProgram.id)
          ? current
          : [...current, { ...assignedProgram, status: 'assigned' }]);
        setAssignedProgramsForUser(String(userId));
      }
      setProgramTargetUser(null);
    } catch (requestError) {
      setProgramError(requestError.message);
    } finally {
      setIsSavingProgram(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <AppLayout
      user={user}
      role="Администратор"
      activePage={page}
      onNavigate={(targetPage) => navigate(`/admin/${targetPage}`)}
      onLogout={handleLogout}
    >
      <main className="min-w-0 flex-1 px-6 py-6 lg:px-8">
        <div className={`w-full ${userId ? 'max-w-6xl' : 'max-w-[1360px]'}`}>
          {page === 'profile' ? (
            <ProfilePage user={user} role="Администратор" />
          ) : (
            <UsersPage
              users={users}
              error={error}
              loading={loading}
              activeActionUserId={activeActionUserId}
              userId={userId}
              selectedUser={selectedUser}
              stackOptions={stackOptions}
              gradeOptions={gradeOptions}
              programs={programOptions}
              assignedPrograms={assignedProgramsForUser === String(userId) ? assignedPrograms : []}
              isSavingProfile={isSavingProfile}
              isSavingExpert={expertActionUserId === selectedUser?.id}
              expertAssignmentError={expertAssignmentError}
              profileError={profileError}
              onSaveProfile={handleSaveProfile}
              onAssignExpert={handleAssignExpert}
              onBack={() => {
                setProfileError('');
                setExpertAssignmentError('');
                navigate('/admin/users');
              }}
              onOpenUser={(selectedUser) => {
                setProfileError('');
                setExpertAssignmentError('');
                navigate(`/admin/users/${selectedUser.id}`);
              }}
              onCreateUser={() => {
                setCreateUserError('');
                setIsCreateUserModalOpen(true);
              }}
              onAssignProgram={(selectedUser) => {
                setProgramTargetUser(selectedUser);
                setSelectedProgramId(String(programOptions[0]?.id || ''));
                setProgramError('');
              }}
              onChangeStack={(selectedUser) => {
                setTargetUser(selectedUser);
                setSelectedStackId(selectedUser.stack_id || stackOptions[0]?.id || '');
                setStackSaveError('');
                setIsChangeStackModalOpen(true);
              }}
              onToggleActive={requestUserStatusChange}
            />
          )}
        </div>
      </main>
      <ChangeStackModal
        user={isChangeStackModalOpen ? targetUser : null}
        stackOptions={stackOptions}
        selectedStackId={selectedStackId}
        error={stackSaveError}
        isSaving={isSavingStack}
        onStackChange={setSelectedStackId}
        onSubmit={handleSaveStack}
        onClose={() => setIsChangeStackModalOpen(false)}
      />
      {isCreateUserModalOpen && (
        <CreateUserModal
          error={createUserError}
          isSaving={isSavingUser}
          stackOptions={stackOptions}
          gradeOptions={gradeOptions}
          experts={users.filter((item) => item.role === 'Эксперт')}
          onSubmit={handleCreateUser}
          onClose={() => setIsCreateUserModalOpen(false)}
        />
      )}
      <AssignProgramModal
        user={programTargetUser}
        programs={programOptions}
        selectedProgramId={selectedProgramId}
        error={programError}
        isSaving={isSavingProgram}
        onProgramChange={(programId) => setSelectedProgramId(String(programId))}
        onSubmit={handleAssignProgram}
        onClose={() => setProgramTargetUser(null)}
      />
      <ConfirmUserStatusModal
        user={statusConfirmationUser}
        isSaving={activeActionUserId === statusConfirmationUser?.id}
        error={statusConfirmationError}
        onConfirm={confirmUserStatusChange}
        onClose={() => setStatusConfirmationUser(null)}
      />
    </AppLayout>
  );
}
