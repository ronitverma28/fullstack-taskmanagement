const statusClass = {
  TODO: "status todo",
  IN_PROGRESS: "status progress",
  DONE: "status done",
};

function formatTimestamp(value) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString();
}

export default function TaskList({ tasks, deletingTaskId, onEdit, onDelete }) {
  if (!tasks.length) {
    return (
      <section className="card">
        <h2>Your Tasks</h2>
        <p className="muted">No tasks yet. Create one from the form above.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Your Tasks</h2>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.description || "-"}</td>
                <td>
                  <span className={statusClass[task.status] || "status"}>{task.status}</span>
                </td>
                <td>{formatTimestamp(task.updatedAt)}</td>
                <td>
                  <div className="actions">
                    <button className="button secondary" onClick={() => onEdit(task)}>
                      Edit
                    </button>
                    <button
                      className="button danger"
                      onClick={() => onDelete(task.id)}
                      disabled={deletingTaskId === task.id}
                    >
                      {deletingTaskId === task.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

