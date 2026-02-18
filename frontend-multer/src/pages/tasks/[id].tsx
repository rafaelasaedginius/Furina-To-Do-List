import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./detail.module.css";
import ProtectedRoute from '../../components/ProtectedRoute';

interface User {
  username: string;
}

interface Attachment {
  filename: string;
  path: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: string;
  dueDate?: string;
  isPublic: boolean;
  tags?: string[];
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
  user?: User;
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
          src="/img/arle-delete.png"
          alt="Delete confirmation"
          width="120"
          height="120"
        />
        <h3 className={styles.modalTitle}>Confirmation</h3>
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

function TaskDetails() {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const { user, token } = useAuth();

  useEffect(() => {
    if (!id) return;

    async function fetchTask() {
      try {
        const response = await fetch(`http://localhost:3000/tasks/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!response.ok) throw new Error("Task not found");
        const data = await response.json();
        setTask(data);
      } catch {
        router.push("/tasks");
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [id, router, token]);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  function canModify() {
    return !!user && !!task?.user && task.user.username === user.username;
  }

  const handleDeleteClick = () => {
    setShowConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!token || !task) return;
    setShowConfirm(false);

    try {
      const response = await fetch(`http://localhost:3000/tasks/${task.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.ok) {
        showNotification("Task deleted successfully! Arlecchino approved ✨", "success");
        setTimeout(() => {
          router.push("/tasks");
        }, 1500);
      } else if (response.status === 401) {
        showNotification("Please login", "error");
      } else if (response.status === 403) {
        showNotification("You can only delete your own tasks", "error");
      } else {
        showNotification("Error deleting task", "error");
      }
    } catch {
      showNotification("Error deleting task", "error");
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p className={styles.loadingText}>Loading task details...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <h2 className={styles.errorTitle}>Task Not Found</h2>
          <p className={styles.errorMessage}>The task you're looking for doesn't exist.</p>
          <a href="/tasks" className={styles.backBtn}>Back to Tasks</a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Task Details</h1>
          <p className={styles.pageSubtitle}>View and manage your task</p>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.actionBar}>
            <a href="/tasks" className={styles.backLink}>←</a>
            <div className={styles.buttonGroup}>
              {canModify() && (
                <a href={`/tasks/${task.id}/edit`} className={styles.btnEdit}>
                  Edit Task
                </a>
              )}
              <button onClick={handleDeleteClick} className={styles.btnDelete}>
                Delete Task
              </button>
            </div>
          </div>
          <div className={styles.titleSection}>
            <h2 className={styles.taskTitle}>{task.title}</h2>
            <div className={styles.metaRow}>
              <span className={`${styles.priorityBadge} ${styles[`priority${task.priority}`]}`}>
                {task.priority}
              </span>
              {task.tags && task.tags.length > 0 && (
                <div className={styles.tagsList}>
                  {task.tags.map((tag, idx) => (
                    <span key={idx} className={styles.tagBadge}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
          {task.attachments && task.attachments.length > 0 && (
            <div className={styles.attachmentSection}>
              <h3 className={styles.sectionTitle}>Attachments ({task.attachments.length})</h3>
              <div className={styles.attachmentGrid}>
                {task.attachments.map((file, idx) => (
                  <div key={idx} className={styles.attachmentItem}>
                    {file.path.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/${file.path}`}
                        alt={file.filename}
                        className={styles.attachmentImage}
                      />
                    ) : (
                      <a
                        href={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/${file.path}`}
                        download
                        className={styles.attachmentFile}
                      >
                        <div className={styles.fileIcon}>📄</div>
                        <div className={styles.fileName}>{file.filename}</div>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          {task.description && (
            <div className={styles.descriptionSection}>
              <h3 className={styles.sectionTitle}>Description</h3>
              <p className={styles.descriptionText}>{task.description}</p>
            </div>
          )}
          <div className={styles.metadataSection}>
            <div className={styles.metadataGrid}>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Due Date</span>
                <span className={styles.metadataValue}>
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }) : "No due date"}
                </span>
              </div>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Created By</span>
                <span className={styles.metadataValue}>{task.user?.username ?? "Anonymous"}</span>
              </div>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Visibility</span>
                <span className={styles.metadataValue}>{task.isPublic ? "Public" : "Private"}</span>
              </div>
              <div className={styles.metadataItem}>
                <span className={styles.metadataLabel}>Created At</span>
                <span className={styles.metadataValue}>
                  {new Date(task.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              </div>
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
          message="Are you sure you want to delete this task? Arlecchino asking!"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowConfirm(false)}
        />
      )}
    </>
  );
}

export default function TaskDetailsPage() {
  return (
    <ProtectedRoute>
      <TaskDetails />
    </ProtectedRoute>
  );
}