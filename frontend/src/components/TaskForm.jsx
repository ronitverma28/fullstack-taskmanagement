import { useEffect, useState } from "react";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "TODO",
};

const statusOptions = [
  { value: "TODO", label: "Todo" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

export default function TaskForm({
  title,
  submitLabel,
  initialValues,
  resetSignal,
  loading,
  onSubmit,
  onCancel,
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialValues) {
      setFormData({
        title: initialValues.title || "",
        description: initialValues.description || "",
        status: initialValues.status || "TODO",
      });
      return;
    }

    setFormData(EMPTY_FORM);
  }, [initialValues, resetSignal]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      status: formData.status,
    });
  };

  return (
    <section className="card">
      <h2>{title}</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="form-group">
          <span>Title</span>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            minLength={3}
            maxLength={120}
            placeholder="Enter task title"
            required
          />
        </label>

        <label className="form-group">
          <span>Description</span>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={2000}
            rows={4}
            placeholder="Add details (optional)"
          />
        </label>

        <label className="form-group">
          <span>Status</span>
          <select name="status" value={formData.status} onChange={handleChange}>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="actions">
          <button className="button primary" type="submit" disabled={loading}>
            {loading ? "Saving..." : submitLabel}
          </button>
          {onCancel ? (
            <button className="button ghost" type="button" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
