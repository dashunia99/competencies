import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getStacksApi,
  getUsersApi,
  updateUserProfileApi,
} from '../../api';
import AppLayout from '../../components/layout/AppLayout';
import ChangeStackModal from '../../features/users/ChangeStackModal';
import ProfilePage from '../employee/ProfilePage';
import { useAuth } from '../../context/useAuth';
import UsersPage from './UsersPage';

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { page = 'users' } = useParams();
  const [users, setUsers] = useState([]);
  const [stackOptions, setStackOptions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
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

    Promise.all([usersRequest, stacksRequest])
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

  const toggleUserActive = (userId) => {
    setUsers((currentUsers) => currentUsers.map((item) => (
      item.id === userId ? { ...item, is_active: !item.is_active } : item
    )));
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
            onChangeStack={(selectedUser) => {
              setTargetUser(selectedUser);
              setSelectedStackId(selectedUser.stack_id || stackOptions[0]?.id || '');
              setStackSaveError('');
              setIsChangeStackModalOpen(true);
            }}
            onToggleActive={toggleUserActive}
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
    </AppLayout>
  );
}
