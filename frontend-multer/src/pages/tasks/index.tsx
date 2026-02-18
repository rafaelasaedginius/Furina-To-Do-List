import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./index.module.css";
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
  status: string;
  tags?: string[];
  attachments: Attachment[];
  createdAt: string;
  updatedAt: string;
  user?: User;
}

function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAuth();
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const allTags = ["WORK", "PERSONAL", "SCHOOL", "URGENT", "HOBBY"];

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
      setTasks(data.filter((task: Task) => task.status === "PENDING"));
      setCurrentPage(1);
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

  async function handleDelete(id: string) {
    if (!token) {
      alert("Please login to delete tasks");
      return;
    }
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        const response = await fetch(`http://localhost:3000/tasks/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          alert("Deleted successfully");
          fetchTasks();
        } else if (response.status === 401) alert("Please login");
        else if (response.status === 403) alert("You can only delete your own tasks");
        else alert("Error deleting task");
      } catch {
        alert("Error deleting task");
      }
    }
  }

  async function toggleStatus(id: string, current: string) {
    try {
      const response = await fetch(`http://localhost:3000/tasks/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: current === "PENDING" ? "COMPLETED" : "PENDING",
        }),
      });

      if (!response.ok) {
        alert("Failed to toggle status");
        return;
      }

      fetchTasks();
    } catch {
      alert("Error toggling status");
    }
  }

  function canModifyTask(task: Task) {
    return !!user && !!task.user && task.user.username === user.username;
  }

  const indexOfLastTask = currentPage * itemsPerPage;
  const indexOfFirstTask = indexOfLastTask - itemsPerPage;
  const currentTasks = tasks.slice(indexOfFirstTask, indexOfLastTask);
  const totalPages = Math.ceil(tasks.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Tasks</h1>
        <p className={styles.subtitle}>Manage and organize your tasks efficiently</p>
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

            <div className={styles.filterGroup}>
              <select
                className={styles.selectFilter}
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>Show 5</option>
                <option value={10}>Show 10</option>
              </select>
            </div>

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

        {user && (
          <div className={styles.createTaskSection}>
            <a href="/tasks/new" className={styles.createTaskBtn}>
              + Create New Task
            </a>
          </div>
        )}

        {!user && (
          <div className={styles.loginPrompt}>
            <a href="/auth/login" className={styles.loginLink}>Login</a> to create and manage tasks
          </div>
        )}
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <div className={styles.loadingText}>Loading tasks...</div>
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
                src={"img/furina-no-tasks.png"}
                alt="No tasks found"
                width="120"
                height="120"
              />
            </div>
            <h3 className={styles.emptyTitle}>No tasks found!</h3>
            <p className={styles.emptyText}>
              Create your first task to get started organizing your work.
            </p>
            {user && (
              <a href="/tasks/new" className={styles.createFirstBtn}>
                Create First Task
              </a>
            )}
          </div>
        ) : (
          <>
            <div className={styles.tableCard}>
              <div className={styles.tableHeader}>
                <div className={styles.colTask}>Task</div>
                <div className={styles.colPriority}>Priority</div>
                <div className={styles.colDate}>Due Date</div>
                <div className={styles.colTags}>Tags</div>
                <div className={styles.colPreview}>Preview</div>
                <div className={styles.colActions}>Actions</div>
              </div>

              {currentTasks.map(task => (
                <div key={task.id} className={styles.tableRow}>
                  <div className={styles.colTask}>
                    <div className={styles.taskTitle}>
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
                    <span className={`${styles.priorityBadge} ${styles[`priority${task.priority}`]}`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className={styles.colDate}>
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                  </div>
                  <div className={styles.colTags}>
                    <div className={styles.tagsList}>
                      {task.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className={styles.tagBadge}>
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
                          className={styles.previewImage}
                        />
                      ) : (
                        <a
                          href={`http://localhost:3000/uploads/${task.attachments[0].path}`}
                          download
                          className={styles.previewFile}
                        >
                          📄 File
                        </a>
                      )
                    ) : (
                      <div className={styles.previewEmpty}>
                        No<br />image
                      </div>
                    )}
                  </div>
                  <div className={styles.colActions}>
                    <div className={styles.actionsContainer}>
                      <input
                        type="checkbox"
                        className={styles.taskCheckbox}
                        checked={task.status === "COMPLETED"}
                        onChange={() => toggleStatus(task.id, task.status)}
                      />

                      <div className={styles.actionButtons}>
                        <a href={`/tasks/${task.id}`} className={styles.btnView}>
                          View
                        </a>

                        {canModifyTask(task) && (
                          <>
                            <a href={`/tasks/${task.id}/edit`} className={styles.btnEdit}>
                              Edit
                            </a>
                            <button
                              className={styles.btnDelete}
                              onClick={() => handleDelete(task.id)}
                            >
                              Del
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className={styles.pagination}>
                <button
                  className={styles.pageBtn}
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <div className={styles.pageNumbers}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                    <button
                      key={number}
                      className={`${styles.pageNumber} ${currentPage === number ? styles.pageActive : ''}`}
                      onClick={() => paginate(number)}
                    >
                      {number}
                    </button>
                  ))}
                </div>

                <button
                  className={styles.pageBtn}
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function TaskListPage() {
  return (
    <ProtectedRoute>
      <TaskList />
    </ProtectedRoute>
  );
}