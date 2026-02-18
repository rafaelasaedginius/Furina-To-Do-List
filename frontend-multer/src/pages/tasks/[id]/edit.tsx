import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../../contexts/AuthContext";
import ProtectedRoute from "../../../components/ProtectedRoute";
import styles from "./edit.module.css";

const priorities = ["LOW", "MEDIUM", "HIGH"];
const tagOptions = ["WORK", "SCHOOL", "PERSONAL", "URGENT", "HOBBY"];

interface Attachment {
  id: string;
  filename: string;
  path: string;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: string;
  isPublic: boolean;
  tags: string[];
  attachments: Attachment[];
  createdAt: string;
}

function EditTaskContent() {
  const [task, setTask] = useState<Task | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState("");
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [removeFiles, setRemoveFiles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const { id: taskId } = router.query;
  const { token } = useAuth();

  useEffect(() => {
    if (!taskId) return;

    async function fetchTask() {
      try {
        const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          router.push("/");
          return;
        }

        const data: Task = await response.json();
        setTask(data);
        setTitle(data.title);
        setDescription(data.description ?? "");
        setPriority(data.priority);
        setDueDate(data.dueDate ? data.dueDate.split("T")[0] : "");
        setTags(Array.isArray(data.tags) ? data.tags : []);
        setIsPublic(data.isPublic);
      } catch {
        router.push("/");
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [taskId, token, router]);

  function handleAddTag() {
    if (selectedTag && !tags.includes(selectedTag)) {
      setTags([...tags, selectedTag]);
      setSelectedTag("");
    }
  }

  function handleRemoveTag(tagToRemove: string) {
    setTags(tags.filter((t) => t !== tagToRemove));
  }

  function toggleRemoveFile(fileId: string) {
    if (removeFiles.includes(fileId)) {
      setRemoveFiles(removeFiles.filter((id) => id !== fileId));
    } else {
      setRemoveFiles([...removeFiles, fileId]);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) setNewFiles(Array.from(e.target.files));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("priority", priority);
    formData.append("dueDate", dueDate || "");
    formData.append("isPublic", JSON.stringify(isPublic));
    tags.forEach((tag) => formData.append("tags", tag));
    newFiles.forEach((file) => formData.append("files", file));
    removeFiles.forEach((id) => formData.append("removeFiles", id));

    try {
      const response = await fetch(`http://localhost:3000/tasks/${taskId}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (response.ok) {
        router.push(`/tasks/${taskId}`);
      } else if (response.status === 401) {
        alert("Please login");
        router.push("/auth/login");
      } else if (response.status === 403) {
        alert("Forbidden: You are not allowed to update this task");
        router.push("/");
      } else {
        alert("Error updating task");
      }
    } catch {
      alert("Error updating task");
    } finally {
      setIsSubmitting(false);
    }
  }

  const availableTags = tagOptions.filter(tag => !tags.includes(tag));

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingText}>Loading task...</div>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <div className={styles.errorText}>Task not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Edit Task</h1>
        <p className={styles.subtitle}>Update the details of your task</p>
      </div>

      <div className={styles.formCard}>
        {task.attachments.length > 0 && (
          <div className={styles.attachmentsSection}>
            <label className={styles.label}>Existing Attachments</label>
            <div className={styles.attachmentsGrid}>
              {task.attachments.map((att) => (
                <div key={att.id} className={styles.attachmentItem}>
                  <button
                    type="button"
                    onClick={() => {
                      toggleRemoveFile(att.id);
                      setTask((prev) =>
                        prev
                          ? { ...prev, attachments: prev.attachments.filter((a) => a.id !== att.id) }
                          : prev
                      );
                    }}
                    className={styles.attachmentRemove}
                    title="Remove attachment"
                  >
                    ×
                  </button>

                  {att.filename.match(/\.(png|jpg|jpeg|gif)$/i) ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/${att.path}`}
                      alt={att.filename}
                      className={styles.attachmentImage}
                    />
                  ) : (
                    <a
                      href={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/${att.path}`}
                      download
                      className={styles.attachmentLink}
                    >
                      {att.filename}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={styles.formGroup}>
          <label className={`${styles.label} ${styles.required}`}>Title</label>
          <input
            type="text"
            className={styles.input}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Description</label>
          <textarea
            className={styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your task in detail..."
          />
        </div>

        <div className={styles.formGroup}>
          <label className={`${styles.label} ${styles.required}`}>Priority</label>
          <select
            className={`${styles.select} ${styles.prioritySelect}`}
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
          >
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Due Date</label>
          <input
            type="date"
            className={styles.input}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.checkboxContainer}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span className={styles.checkboxLabel}>Make this task public</span>
          </label>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Tags</label>
          <div className={styles.tagSelector}>
            <select
              className={`${styles.select} ${styles.tagDropdown}`}
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
            >
              <option value="">Select a tag...</option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
            <button
              type="button"
              className={styles.addTagBtn}
              onClick={handleAddTag}
              disabled={!selectedTag}
            >
              Add Tag
            </button>
          </div>
          <div className={styles.tagsDisplay}>
            {tags.length === 0 ? (
              <div className={styles.emptyTags}>No tags added yet</div>
            ) : (
              tags.map((tag) => (
                <span key={tag} className={styles.tagItem}>
                  {tag}
                  <button
                    type="button"
                    className={styles.tagRemove}
                    onClick={() => handleRemoveTag(tag)}
                    title="Remove tag"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Add New Attachments</label>
          <input
            type="file"
            className={styles.fileInput}
            multiple
            onChange={handleFileChange}
          />
          {newFiles.length > 0 && (
            <div className={styles.fileList}>
              {newFiles.length} new file(s) selected
            </div>
          )}
        </div>

        <div className={styles.btnGroup}>
          <button 
            type="button" 
            className={styles.btnPrimary} 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Updating Task..." : "Update Task"}
          </button>
          <a href={`/tasks/${taskId}`} className={styles.btnSecondary}>Cancel</a>
        </div>
      </div>
    </div>
  );
}

export default function EditTask() {
  return (
    <ProtectedRoute>
      <EditTaskContent />
    </ProtectedRoute>
  );
}