import { useEffect, useState } from "react";
import styles from "./feeds.module.css";
import ProtectedRoute from '../../../components/ProtectedRoute';

interface User {
  id: string;
  username: string;
  name: string;
}

interface Attachment {
  filename: string;
  path: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  username: string;
  tags?: string[];
  attachments?: Attachment[];
  dueDate?: string;
}

function FeedsPublicLists() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const fetchUsers = async () => {
    const res = await fetch(`http://localhost:3000/users?search=${search}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const fetchPublicTasks = async (userId: string) => {
    setLoadingTasks(true);
    const res = await fetch(`http://localhost:3000/tasks/public/list?userId=${userId}`);

    if (!res.ok) {
      console.error("Failed to fetch public tasks. Status:", res.status);
      setTasks([]);
      setLoadingTasks(false);
      return;
    }
    const data = await res.json();
    console.log("Fetched tasks:", data);
    if (Array.isArray(data)) {
      setTasks(data);
    } else {
      setTasks([]);
    }
    setLoadingTasks(false);
  };

  const handleSelectUser = (user: User) => {
    if (selectedUserId === user.id) {
      setSelectedUserId(null);
      setTasks([]);
    } else {
      setSelectedUserId(user.id);
      fetchPublicTasks(user.id);
    }
  };

  const getSelectedUser = () => {
    return users.find(u => u.id === selectedUserId);
  };

  const isImageFile = (filename: string) => {
    return /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filename);
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return '📕';
      case 'doc':
      case 'docx':
        return '📘';
      case 'xls':
      case 'xlsx':
        return '📗';
      case 'zip':
      case 'rar':
        return '📦';
      default:
        return '📄';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Feeds</h1>
        <p className={styles.subtitle}>Discover public tasks from other users</p>
      </div>

      <div className={styles.contentCard}>
        <div className={styles.searchSection}>
          <input
            type="text"
            placeholder="Search user by username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.userSection}>
          <h3 className={styles.sectionTitle}>Users</h3>
          
          {users.length === 0 && (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>No users found.</p>
            </div>
          )}

          <div className={styles.userList}>
            {users.map((user) => (
              <div key={user.id} className={styles.userCard}>
                <div 
                  className={`${styles.userHeader} ${selectedUserId === user.id ? styles.userHeaderActive : ''}`}
                  onClick={() => handleSelectUser(user)}
                >
                  <div className={styles.userInfo}>
                    <div className={styles.userAvatar}>
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.userDetails}>
                      <div className={styles.username}>{user.username}</div>
                      <div className={styles.name}>{user.name}</div>
                    </div>
                  </div>
                  <div className={styles.expandIcon}>
                    {selectedUserId === user.id ? '▼' : '▶'}
                  </div>
                </div>

                {selectedUserId === user.id && (
                  <div className={styles.tasksAccordion}>
                    {loadingTasks && (
                      <div className={styles.loadingContainer}>
                        <div className={styles.spinner}></div>
                        <p className={styles.loadingText}>Loading tasks...</p>
                      </div>
                    )}

                    {!loadingTasks && tasks.length === 0 && (
                      <div className={styles.emptyState}>
                        <p className={styles.emptyText}>No public tasks available.</p>
                      </div>
                    )}

                    {!loadingTasks && tasks.length > 0 && (
                      <div className={styles.taskGrid}>
                        {tasks.map((task) => (
                          <div key={task.id} className={styles.taskCard}>
                            <div className={styles.taskHeader}>
                              <h4 className={styles.taskTitle}>{task.title}</h4>
                              <span className={`${styles.priorityBadge} ${styles[`priority${task.priority}`]}`}>
                                {task.priority}
                              </span>
                            </div>
                            {task.description && (
                              <p className={styles.taskDescription}>{task.description}</p>
                            )}
                            {task.tags && task.tags.length > 0 && (
                              <div className={styles.tagsContainer}>
                                {task.tags.map((tag, idx) => (
                                  <span key={idx} className={styles.tagBadge}>{tag}</span>
                                ))}
                              </div>
                            )}
                            {task.attachments && task.attachments.length > 0 && (
                              <div className={styles.attachmentsContainer}>
                                <div className={styles.attachmentsLabel}>
                                  📎 {task.attachments.length} attachment{task.attachments.length > 1 ? 's' : ''}
                                </div>
                                <div className={styles.attachmentsList}>
                                  {task.attachments.map((file, idx) => (
                                    <div key={idx} className={styles.attachmentPreview}>
                                      {file.path.match(/\.(png|jpg|jpeg|gif|webp)$/i) ? (
                                        <img
                                          src={`http://localhost:3000/uploads/${file.path}`}
                                          alt={file.filename}
                                          className={styles.attachmentImage}
                                          onError={(e) => {
                                            console.error('Image load error:', file.path);
                                          }}
                                        />
                                      ) : (
                                        <a
                                          href={`http://localhost:3000/uploads/${file.path}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className={styles.attachmentFile}
                                          title={file.filename}
                                        >
                                          <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                                            {getFileIcon(file.filename)}
                                          </div>
                                          <div style={{ fontSize: '0.7rem', wordBreak: 'break-word' }}>
                                            {file.filename.length > 15 
                                              ? file.filename.substring(0, 12) + '...' 
                                              : file.filename}
                                          </div>
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            <div className={styles.taskFooter}>
                              {task.dueDate && (
                                <span className={styles.dueDate}>
                                  Due: {new Date(task.dueDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedsPage() {
  return (
    <ProtectedRoute>
      <FeedsPublicLists />
    </ProtectedRoute>
  );
}