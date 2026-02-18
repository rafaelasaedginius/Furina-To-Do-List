import { useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../../contexts/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import styles from "./new.module.css";

const priorities = ["LOW", "MEDIUM", "HIGH"];
const tagOptions = ["WORK", "SCHOOL", "PERSONAL", "URGENT", "HOBBY"];

function NewTaskContent() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTag, setSelectedTag] = useState("");

  const router = useRouter();
  const { token } = useAuth();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    setFiles(Array.from(e.target.files));
  }

  function handleAddTag() {
    if (selectedTag && !tags.includes(selectedTag)) {
      setTags([...tags, selectedTag]);
      setSelectedTag("");
    }
  }

  function handleRemoveTag(tagToRemove: string) {
    setTags(tags.filter((t) => t !== tagToRemove));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !priority || !dueDate) return;

    setIsSubmitting(true);

    console.log("Token before submit:", token);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("priority", priority);
    formData.append("dueDate", dueDate);
    formData.append("isPublic", JSON.stringify(isPublic));
    tags.forEach((tag) => formData.append("tags", tag));
    files.forEach((file) => formData.append("files", file));

    try {
      const response = await fetch("http://localhost:3000/tasks", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        router.push("/tasks");
      } else if (response.status === 401) {
        alert("Please login");
        router.push("/auth/login");
      } else {
        alert("Error creating task");
      }
    } catch (error) {
      alert("Error creating task: " + (error instanceof Error ? error.message : "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  }

  const availableTags = tagOptions.filter(tag => !tags.includes(tag));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Create New Task</h1>
        <p className={styles.subtitle}>Fill in the details below to create your task</p>
      </div>

      <div className={styles.formCard}>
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
            onChange={(e) => setPriority(e.target.value)}
          >
            {priorities.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label className={`${styles.label} ${styles.required}`}>Due Date</label>
          <input
            type="date"
            className={styles.input}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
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
          <label className={styles.label}>Attachments</label>
          <input
            type="file"
            className={styles.fileInput}
            multiple
            onChange={handleFileChange}
          />
          {files.length > 0 && (
            <div className={styles.fileList}>
              {files.length} file(s) selected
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
            {isSubmitting ? "Creating Task..." : "Create Task"}
          </button>
          <a href="/tasks" className={styles.btnSecondary}>Cancel</a>
        </div>
      </div>
    </div>
  );
}

export default function NewTask() {
  return (
    <ProtectedRoute>
      <NewTaskContent />
    </ProtectedRoute>
  );
}