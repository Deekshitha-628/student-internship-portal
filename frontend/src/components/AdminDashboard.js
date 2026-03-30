import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import api from "../services/api";

const ROLE_STYLES = {
  student: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  company: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  admin:   "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [uRes, iRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/internships"),
      ]);
      setUsers(uRes.data);
      setInternships(iRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      showToast("User deleted.");
      fetchAll();
    } catch { showToast("Delete failed."); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const handleLogout = () => { logout(); navigate("/login"); };

  const stats = [
    { label: "Total users", value: users.length, icon: "👥", color: "text-indigo-400" },
    { label: "Internships", value: internships.length, icon: "📋", color: "text-violet-400" },
    { label: "Students", value: users.filter(u => u.role === "student").length, icon: "🎓", color: "text-emerald-400" },
    { label: "Companies", value: users.filter(u => u.role === "company").length, icon: "🏢", color: "text-amber-400" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-rose-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 bg-slate-900 border-r border-slate-800 flex flex-col py-6 px-4 shrink-0">
          <div className="flex items-center gap-2 px-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-xs font-bold">IB</div>
            <div>
              <p className="font-semibold text-white text-sm leading-none">InternBridge</p>
              <p className="text-rose-400 text-xs">Admin panel</p>
            </div>
          </div>
          <nav className="space-y-1 flex-1">
            {[
              { key: "users", label: "Users", icon: "👥" },
              { key: "internships", label: "Internships", icon: "📋" },
            ].map((item) => (
              <button key={item.key} onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  tab === item.key ? "bg-rose-600 text-white font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}>
                <span>{item.icon}</span>{item.label}
              </button>
            ))}
          </nav>
          <div className="border-t border-slate-800 pt-4">
            <div className="px-3 py-2 mb-2">
              <p className="text-xs font-medium text-white">{user?.email}</p>
              <p className="text-xs text-rose-400">Administrator</p>
            </div>
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
              <span>🚪</span> Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-white capitalize">{tab === "users" ? "All Users" : "All Internships"}</h1>
            <p className="text-slate-400 text-sm mt-1">Platform overview</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full" />
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-4 mb-8">
                {stats.map((s) => (
                  <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-slate-400 text-sm">{s.label}</span>
                      <span className="text-xl">{s.icon}</span>
                    </div>
                    <p className={`text-3xl font-semibold ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Users Tab */}
              {tab === "users" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800">
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Name</th>
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Email</th>
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Role</th>
                        <th className="text-right text-xs text-slate-400 font-medium px-5 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-800/50 transition">
                          <td className="px-5 py-3.5 font-medium text-white">{u.name}</td>
                          <td className="px-5 py-3.5 text-slate-400">{u.email}</td>
                          <td className="px-5 py-3.5">
                            <span className={`text-xs px-2.5 py-1 rounded-full border capitalize ${ROLE_STYLES[u.role] || ""}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {u.role !== "admin" && (
                              <button onClick={() => deleteUser(u.id)}
                                className="text-xs px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition">
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && <p className="text-center text-slate-500 text-sm py-10">No users found.</p>}
                </div>
              )}

              {/* Internships Tab */}
              {tab === "internships" && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800">
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Title</th>
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Location</th>
                        <th className="text-left text-xs text-slate-400 font-medium px-5 py-3">Stipend</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {internships.map(i => (
                        <tr key={i.internship_id} className="hover:bg-slate-800/50 transition">
                          <td className="px-5 py-3.5 font-medium text-white">{i.title}</td>
                          <td className="px-5 py-3.5 text-slate-400">{i.location}</td>
                          <td className="px-5 py-3.5 text-emerald-400">{i.stipend ? `₹${i.stipend}/mo` : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {internships.length === 0 && <p className="text-center text-slate-500 text-sm py-10">No internships found.</p>}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}