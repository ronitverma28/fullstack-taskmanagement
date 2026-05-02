export default function Navbar({ onLogout }) {
  const user = JSON.parse(localStorage.getItem("auth_user") || "{}");

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <h1>Task Manager</h1>
        <p>{user?.name ? `Signed in as ${user.name}` : "Manage your work clearly"}</p>
      </div>
      <button className="button danger" onClick={onLogout}>
        Logout
      </button>
    </header>
  );
}

