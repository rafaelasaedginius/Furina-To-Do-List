import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import styles from './profile.module.css';

interface UserProfile {
  id: string;
  username: string;
  name: string;
  email: string;
}

interface NotificationProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

function Notification({ message, type, onClose }: NotificationProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${styles.notification} ${type === 'success' ? styles.success : styles.error}`}>
      <span className={styles.notificationMessage}>{message}</span>
      <button className={styles.notificationClose} onClick={onClose}>
        ×
      </button>
    </div>
  );
}

interface ConfirmModalProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ message, onConfirm, onCancel }: ConfirmModalProps) {
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <img
          src={"img/arle-delete.png"}
          alt="No tasks found"
          width="120"
          height="120"
        />
        <h3 className={styles.modalTitle}>Confrimation</h3>
        <p className={styles.modalMessage}>{message}</p>
        <div className={styles.modalButtons}>
          <button className={`${styles.modalButton} ${styles.cancelButton}`} onClick={onCancel}>
            Cancel
          </button>
          <button className={`${styles.modalButton} ${styles.confirmButton}`} onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfilePage() {
  const { user, token, isAuthLoaded, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!isAuthLoaded) return;
    if (!user || !token) {
      router.push('/auth/login');
    }
  }, [isAuthLoaded, user, token, router]);

  useEffect(() => {
    if (!isAuthLoaded || !user || !token) return;

    const fetchProfile = async () => {
      try {
        const res = await fetch(`http://localhost:3000/users/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch profile');
        const data: UserProfile = await res.json();
        setProfile(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthLoaded, user, token]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    if (!profile || !token) return;

    try {
      const res = await fetch(`http://localhost:3000/users/${profile.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: profile.username,
          name: profile.name,
          email: profile.email,
        }),
      });

      if (!res.ok) throw new Error('Update failed');
      await refreshUser();
      showNotification('Furina says hello to new you! ✨', 'success');
      setTimeout(() => router.push('/tasks'), 1500);
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  const handleDeleteClick = () => {
    setShowConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!profile || !token) return;
    setShowConfirm(false);

    try {
      const res = await fetch(`http://localhost:3000/users/${profile.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Delete failed');

      showNotification('Furina says goodbye 👋', 'success');
      setTimeout(() => {
        logout();
        router.push('/auth/login');
      }, 1500);
    } catch (err: any) {
      showNotification(err.message, 'error');
    }
  };

  if (!isAuthLoaded || loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingText}>
          <div className={styles.spinner}></div>
          Loading your profile...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <div className={styles.errorText}>Error: {error}</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={styles.error}>
        <div className={styles.errorText}>No user data</div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <button
            onClick={() => router.push('/tasks')}
            className={styles.backButton}
          >
            ←
          </button>

          <div className={styles.card}>
            <h2 className={styles.title}>Profile</h2>

            <div className={styles.formGroup}>
              <label className={styles.label}>Username:</label>
              <input
                name="username"
                value={profile.username}
                onChange={handleChange}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Name:</label>
              <input
                name="name"
                value={profile.name}
                onChange={handleChange}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Email:</label>
              <input
                name="email"
                value={profile.email}
                onChange={handleChange}
                className={styles.input}
              />
            </div>

            <div className={styles.buttonGroup}>
              <button
                onClick={handleUpdate}
                className={`${styles.button} ${styles.updateButton}`}
              >
                Update Profile
              </button>

              <button
                onClick={handleDeleteClick}
                className={`${styles.button} ${styles.deleteButton}`}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      {showConfirm && (
        <ConfirmModal
          message="Are you sure you want to delete your account? Arlecchino asking!"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}