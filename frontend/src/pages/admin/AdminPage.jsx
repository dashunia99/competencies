import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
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
import CreateUserModal from '../../features/users/CreateUserModal';
import ProfilePage from '../employee/ProfilePage';
import { useAuth } from '../../context/useAuth';
import UsersPage from './UsersPage';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'users' } = useParams();
  const [users, setUsers] = useState([]);
  const [stackOptions, setStackOptions] = useState([]);
  const [programOptions, setProgramOptions] = useState([]);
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
  const [targetUser, setTargetUser] = useState(null);
  const [isChangeStackModalOpen, setIsChangeStackModalOpen] = useState(false);
  const [selectedStackId, setSelectedStackId] = useState('');
  const [stackSaveError, setStackSaveError] = useState('');
  const [isSavingStack, setIsSavingStack] = useState(false);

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

    Promise.all([usersRequest, stacksRequest, programsRequest])
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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

  const changeUserActive = async (targetUser) => {
    setActiveActionUserId(targetUser.id);
    setError('');
    try {
      const updatedUser = targetUser.is_active
        ? await blockUserApi(targetUser.id)
        : await unblockUserApi(targetUser.id);
      setUsers((currentUsers) => currentUsers.map((item) => (
        item.id === updatedUser.id ? { ...item, ...updatedUser } : item
      )));
    } catch (requestError) {
      setError(requestError.message);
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

  const handleAssignProgram = async (event) => {
    event.preventDefault();
    if (!programTargetUser || !selectedProgramId) return;

    setIsSavingProgram(true);
    setProgramError('');
    try {
      await assignProgramToUserApi(programTargetUser.id, Number(selectedProgramId));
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
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-8">
        {page === 'profile' ? (
          <ProfilePage user={user} role="Администратор" />
        ) : (
          <UsersPage
            users={users}
            error={error}
            loading={loading}
            activeActionUserId={activeActionUserId}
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
            onToggleActive={changeUserActive}
          />
        )}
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
    </AppLayout>
  );
}
