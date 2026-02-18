import { useEffect, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import styles from "./completed.module.css";
import ProtectedRoute from '../../../components/ProtectedRoute';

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
  status: string;
  tags?: string[];
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
  user?: User;
}

interface NotificationProps {
  message: string;
  type: 'success' | 'error' | 'warning';
  onClose: () => void;
}

function Notification({ message, type, onClose }: NotificationProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${styles.notification} ${styles[type]}`}>
      <span className={styles.notificationMessage}>{message}</span>
      <button className={styles.notificationClose} onClick={onClose}>
        ×
      </button>
    </div>
  );
}

function CompletedTaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAuth();
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);
  const allTags = ["WORK", "PERSONAL", "SCHOOL", "URGENT", "HOBBY"];

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setNotification({ message, type });
  };

  function toggleTag(tag: string) {
    setTagsFilter(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }

  async function fetchTasks() {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (priorityFilter) params.append("priority", priorityFilter);
      if (tagsFilter.length > 0) {
        tagsFilter.forEach(tag => params.append("tags", tag));
      }

      const response = await fetch(`http://localhost:3000/tasks?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error("Failed to fetch tasks");
      const data = await response.json();
      setTasks(data.filter((task: Task) => task.status === "COMPLETED"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      fetchTasks();
    } else {
      setLoading(false);
      setError("You are not logged in. Please log in to view your tasks.");
    }
  }, [token]);

  async function handleUndo(id: string) {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: "PENDING",
        }),
      });

      if (!response.ok) {
        showNotification("Failed to undo task", "error");
        return;
      }

      showNotification("Task restored to pending! You need to complete it again!", "warning");
      fetchTasks();
    } catch {
      showNotification("Error undoing task", "error");
    }
  }

  function canModifyTask(task: Task) {
    return !!user && !!task.user && task.user.username === user.username;
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Completed Tasks</h1>
          <p className={styles.subtitle}>View and manage your completed tasks</p>
        </div>

        <div className={styles.contentCard}>
          <div className={styles.filterSection}>
            <div className={styles.filterRow}>
              <div className={styles.filterGroup}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search by title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className={styles.filterGroup}>
                <select
                  className={styles.selectFilter}
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="">All Priority</option>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>

              <div className={styles.filterGroup}></div>

              <button className={styles.filterBtn} onClick={fetchTasks}>
                Apply Filter
              </button>
            </div>

            <div className={styles.tagsFilterRow}>
              {allTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  className={`${styles.tagFilterBtn} ${tagsFilter.includes(tag) ? styles.tagFilterActive : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
          
          {loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <div className={styles.loadingText}>Loading completed tasks...</div>
            </div>
          ) : error ? (
            <div className={styles.errorContainer}>
              <h4 className={styles.errorTitle}>Error</h4>
              <p className={styles.errorMessage}>{error}</p>
              <button className={styles.retryBtn} onClick={fetchTasks}>
                Try Again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <img
                  src={"../img/furina-no-completed.png"}
                  alt="No tasks found"
                  width="120"
                  height="120"
                />
              </div>
              <h3 className={styles.emptyTitle}>
                No completed tasks found!
              </h3>
              <p className={styles.emptyText}>
                Complete some tasks to see them appear here.
              </p>
              <a href="/tasks" className={styles.createFirstBtn}>
                Go to Tasks
              </a>
            </div>
          ) : (
            <div className={styles.tableCard}>
              <div className={styles.tableHeader}>
                <div className={styles.colTask}>Task</div>
                <div className={styles.colPriority}>Priority</div>
                <div className={styles.colDate}>Due Date</div>
                <div className={styles.colTags}>Tags</div>
                <div className={styles.colPreview}>Preview</div>
                <div className={styles.colActions}>Actions</div>
              </div>

              {tasks.map(task => (
                <div key={task.id} className={styles.tableRowCompleted}>
                  <div className={styles.colTask}>
                    <div className={styles.taskTitleCompleted}>
                      {task.title}
                    </div>
                    {task.description && (
                      <div className={styles.taskDesc}>
                        {task.description.substring(0, 60)}
                        {task.description.length > 60 ? '...' : ''}
                      </div>
                    )}
                    <div className={styles.taskAuthor}>
                      by {task.user?.username}
                    </div>
                  </div>

                  <div className={styles.colPriority}>
                    <span className={`${styles.priorityBadge} ${styles[`priority${task.priority}`]} ${styles.priorityCompleted}`}>
                      {task.priority}
                    </span>
                  </div>

                  <div className={styles.colDate}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                  </div>

                  <div className={styles.colTags}>
                    <div className={styles.tagsList}>
                      {task.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className={`${styles.tagBadge} ${styles.tagCompleted}`}>
                          {tag}
                        </span>
                      ))}
                      {task.tags && task.tags.length > 2 && (
                        <span className={styles.tagMore}>
                          +{task.tags.length - 2}
                        </span>
                      )}
                    </div>
                    {task.attachments.length > 0 && (
                      <div className={styles.attachmentCount}>
                        📎 {task.attachments.length} file(s)
                      </div>
                    )}
                  </div>

                  <div className={styles.colPreview}>
                    {task.attachments.length > 0 ? (
                      task.attachments[0].path.match(/\.(png|jpg|jpeg|gif)$/i) ? (
                        <img
                          src={`http://localhost:3000/uploads/${task.attachments[0].path}`}
                          alt={task.attachments[0].filename}
                          className={`${styles.previewImage} ${styles.previewCompleted}`}
                        />
                      ) : (
                        <div className={`${styles.previewFile} ${styles.previewCompleted}`}>
                          📄 File
                        </div>
                      )
                    ) : (
                      <div className={`${styles.previewEmpty} ${styles.previewCompleted}`}>
                        No<br/>image
                      </div>
                    )}
                  </div>

                  <div className={styles.colActions}>
                    <div className={styles.actionsContainer}>
                      <button
                        onClick={() => handleUndo(task.id)}
                        className={styles.btnUndo}
                      >
                        ↩ Undo
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </>
  );
}

export default function CompletedTasksPage() {
  return (
    <ProtectedRoute>
      <CompletedTaskList />
    </ProtectedRoute>
  );
}