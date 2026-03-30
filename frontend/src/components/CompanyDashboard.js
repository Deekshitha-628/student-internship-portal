import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import api from "../services/api";

const STATUS_STYLES = {
  applied:  "bg-amber-500/10 text-amber-400 border-amber-500/20",
  accepted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
};

function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
        {children}
      </div>
    </div>
  );
}

export default function CompanyDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", requirements: "" });
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => { fetchApplicants(); }, []);

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const res = await api.get("/companies/applicants");
      setApplicants(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/companies/post", {
        title: form.title,
        description: form.description,
        requirements: form.requirements,
      });
      showToast("Internship posted successfully!");
      setShowModal(false);
      setForm({ title: "", description: "", requirements: "" });
      fetchApplicants();
    } catch (err) {
      showToast(err.response?.data?.message || "Post failed.");
    } finally { setSaving(false); }
  };

  const handleStatus = async (applicationId, status) => {
    setUpdating(applicationId);
    try {
      await api.put(`/companies/applicants/${applicationId}/status`, { status });
      showToast(`Application ${status} successfully!`);
      fetchApplicants();
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed.");
    } finally { setUpdating(null); }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };
  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-violet-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg">{toast}</div>
      )}
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 bg-slate-900 border-r border-slate-800 flex flex-col py-6 px-4 shrink-0">
          <div className="flex items-center gap-2 px-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-xs font-bold">IB</div>
            <span className="font-semibold text-white text-sm">InternBridge</span>
          </div>
          <nav className="space-y-1 flex-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm bg-violet-600 text-white font-medium">
              <span>👥</span> Applicants
            </button>
          </nav>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <span>🚪</span> Sign out
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold text-white">Applicants</h1>
              <p className="text-slate-400 text-sm mt-1">
                Welcome, <span className="text-violet-400 font-medium">{user?.email}</span>
              </p>
            </div>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-all active:scale-95">
              <span>+</span> Post Internship
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full" />
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: "Total applicants", value: applicants.length, icon: "👥" },
                  { label: "Accepted", value: applicants.filter(a => a.status === "accepted").length, icon: "✅" },
                  { label: "Pending", value: applicants.filter(a => a.status === "applied").length, icon: "⏳" },
                ].map((s) => (
                  <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-slate-400 text-sm">{s.label}</span>
                      <span className="text-2xl">{s.icon}</span>
                    </div>
                    <p className="text-3xl font-semibold text-white">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Applicants list */}
              <div className="grid gap-4">
                {applicants.length === 0 && (
                  <p className="text-slate-400 text-sm">No applications received yet.</p>
                )}
                {applicants.map((app) => (
                  <div key={app.application_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-slate-700 transition">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm">{app.name}</p>
                      <p className="text-slate-400 text-xs mt-0.5">{app.email}</p>
                      <p className="text-slate-500 text-xs mt-1">
                        For: <span className="text-slate-300">{app.title}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Status badge */}
                      <span className={`text-xs px-3 py-1 rounded-full border font-medium capitalize ${STATUS_STYLES[app.status] || STATUS_STYLES.applied}`}>
                        {app.status}
                      </span>
                      {/* Accept/Reject buttons — only show if still pending */}
                      {app.status === "applied" && (
                        <>
                          <button
                            onClick={() => handleStatus(app.application_id, "accepted")}
                            disabled={updating === app.application_id}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs rounded-lg border border-emerald-500/20 transition disabled:opacity-50">
                            {updating === app.application_id ? "…" : "Accept"}
                          </button>
                          <button
                            onClick={() => handleStatus(app.application_id, "rejected")}
                            disabled={updating === app.application_id}
                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs rounded-lg border border-red-500/20 transition disabled:opacity-50">
                            {updating === app.application_id ? "…" : "Reject"}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Post Modal */}
      <Modal show={showModal} onClose={() => setShowModal(false)}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-white">Post Internship</h2>
          <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white text-xl leading-none">×</button>
        </div>
        <form onSubmit={handlePost} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Job title *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
              placeholder="e.g. React Developer Intern"
              className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Description *</label>
            <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required
              placeholder="e.g. Work on frontend components using React"
              className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Requirements *</label>
            <textarea rows={2} value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} required
              placeholder="e.g. React, JavaScript, CSS"
              className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 py-2.5 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-800 transition">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition disabled:opacity-60">
              {saving ? "Posting…" : "Post Internship"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}