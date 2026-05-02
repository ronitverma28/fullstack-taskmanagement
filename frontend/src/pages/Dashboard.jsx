import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import Navbar from "../components/Navbar";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.validationErrors) {
    return Object.values(data.validationErrors).join(" | ");
  }
  if (data?.message) {
    return data.message;
  }
  return error.message || "Request failed";
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [createResetSignal, setCreateResetSignal] = useState(0);

  const clearNotices = () => {
    setActionError("");
    setActionSuccess("");
  };

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    setLoadingError("");

    try {
      const response = await api.get("/tasks");
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setLoadingError(getErrorMessage(error));
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreateTask = async (payload) => {
    clearNotices();
    setIsCreating(true);

    try {
      const response = await api.post("/tasks", payload);
      setTasks((current) => [response.data, ...current]);
      setCreateResetSignal((value) => value + 1);
      setActionSuccess("Task created successfully.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateTask = async (payload) => {
    if (!editingTask?.id) return;
    clearNotices();
    setIsUpdating(true);

    try {
      const response = await api.put(`/tasks/${editingTask.id}`, payload);
      setTasks((current) =>
        current.map((task) => (task.id === editingTask.id ? response.data : task))
      );
      setEditingTask(null);
      setActionSuccess("Task updated successfully.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm("Delete this task?");
    if (!confirmed) return;

    clearNotices();
    setDeletingTaskId(taskId);

    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((current) => current.filter((task) => task.id !== taskId));
      if (editingTask?.id === taskId) {
        setEditingTask(null);
      }
      setActionSuccess("Task deleted successfully.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDeletingTaskId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("auth_user");
    navigate("/login", { replace: true });
  };

  const formTitle = useMemo(
    () => (editingTask ? `Edit Task #${editingTask.id}` : "Create Task"),
    [editingTask]
  );

  return (
    <div className="page-shell">
      <Navbar onLogout={handleLogout} />

      <main className="dashboard">
        {actionSuccess ? <p className="message success">{actionSuccess}</p> : null}
        {actionError ? <p className="message error">{actionError}</p> : null}
        {loadingError ? <p className="message error">{loadingError}</p> : null}

        <TaskForm
          key={editingTask ? `edit-${editingTask.id}` : `create-${createResetSignal}`}
          title={formTitle}
          submitLabel={editingTask ? "Update Task" : "Add Task"}
          initialValues={editingTask || undefined}
          resetSignal={createResetSignal}
          loading={editingTask ? isUpdating : isCreating}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onCancel={editingTask ? () => setEditingTask(null) : undefined}
        />

        {loadingTasks ? (
          <section className="card">
            <h2>Your Tasks</h2>
            <p className="muted">Loading tasks...</p>
          </section>
        ) : (
          <TaskList
            tasks={tasks}
            deletingTaskId={deletingTaskId}
            onEdit={(task) => {
              clearNotices();
              setEditingTask(task);
            }}
            onDelete={handleDeleteTask}
          />
        )}
      </main>
    </div>
  );
}

