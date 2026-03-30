import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import api from "../services/api";

const STATUS_STYLES = {
  applied:  "bg-amber-500/10 text-amber-400 border-amber-500/20",
  accepted: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function StudentDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tab, setTab] = useState("browse");
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: "", profile: "", resume: "" });
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [applying, setApplying] = useState(null);
  const [toast, setToast] = useState({ msg: "", type: "indigo" });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [intRes, appRes, profRes] = await Promise.all([
        api.get("/students/internships"),
        api.get("/students/applications"),
        api.get("/students/profile"),
      ]);
      setInternships(intRes.data);
      setApplications(appRes.data);
      setProfile(profRes.data);
      setProfileForm({
        name: profRes.data.name || "",
        profile: profRes.data.profile || "",
        resume: profRes.data.resume || "",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (internship_id) => {
    setApplying(internship_id);
    try {
      await api.post("/students/apply", { internship_id });
      showToast("Applied successfully!", "indigo");
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not apply.", "red");
    } finally { setApplying(null); }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/students/profile", profileForm);
      showToast("Profile updated!", "green");
      setEditMode(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed.", "red");
    } finally { setSaving(false); }
  };

  const showToast = (msg, type = "indigo") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "indigo" }), 3000);
  };

  const handleLogout = () => { logout(); navigate("/login"); };
  const appliedIds = new Set(applications.map((a) => a.internship_id));
  const filtered = internships.filter((i) =>
    i.title?.toLowerCase().includes(search.toLowerCase()) ||
    i.location?.toLowerCase().includes(search.toLowerCase())
  );

  const toastColors = {
    indigo: "bg-indigo-600",
    green: "bg-emerald-600",
    red: "bg-red-600",
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {toast.msg && (
        <div className={`fixed top-4 right-4 z-50 ${toastColors[toast.type]} text-white text-sm px-4 py-3 rounded-xl shadow-lg transition-all`}>
          {toast.msg}
        </div>
      )}

      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 bg-slate-900 border-r border-slate-800 flex flex-col py-6 px-4 shrink-0">
          <div className="flex items-center gap-2 px-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-xs font-bold">IB</div>
            <span className="font-semibold text-white text-sm">InternBridge</span>
          </div>
          <nav className="space-y-1 flex-1">
            {[
              { key: "browse", label: "Browse Internships", icon: "🔍" },
              { key: "applications", label: "My Applications", icon: "📨" },
              { key: "profile", label: "My Profile", icon: "👤" },
            ].map((item) => (
              <button key={item.key} onClick={() => setTab(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  tab === item.key ? "bg-indigo-600 text-white font-medium" : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}>
                <span>{item.icon}</span>{item.label}
              </button>
            ))}
          </nav>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
            <span>🚪</span> Sign out
          </button>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-white">
              {tab === "browse" && "Browse Internships"}
              {tab === "applications" && "My Applications"}
              {tab === "profile" && "My Profile"}
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Welcome, <span className="text-indigo-400 font-medium">{profile?.name || user?.email}</span>
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: "Available", value: internships.length, icon: "📋" },
                  { label: "Applied", value: applications.length, icon: "📨" },
                  { label: "Accepted", value: applications.filter(a => a.status === "accepted").length, icon: "✅" },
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

              {/* Browse Tab */}
              {tab === "browse" && (
                <>
                  <div className="mb-5">
                    <input type="text" placeholder="Search by title or location…"
                      value={search} onChange={(e) => setSearch(e.target.value)}
                      className="w-full max-w-md bg-slate-900 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div className="grid gap-4">
                    {filtered.length === 0 && <p className="text-slate-400 text-sm">No internships found.</p>}
                    {filtered.map((item) => (
                      <div key={item.internship_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start justify-between gap-4 hover:border-slate-700 transition">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-white text-sm mb-1">{item.title}</h3>
                          {item.location && <p className="text-slate-400 text-xs mb-1">{item.location}</p>}
                          <p className="text-slate-500 text-xs line-clamp-2">{item.description}</p>
                          {item.requirements && (
                            <p className="text-indigo-400 text-xs mt-2">Requirements: {item.requirements}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleApply(item.internship_id)}
                          disabled={appliedIds.has(item.internship_id) || applying === item.internship_id}
                          className={`shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                            appliedIds.has(item.internship_id)
                              ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                              : "bg-indigo-600 hover:bg-indigo-500 text-white active:scale-95"
                          }`}>
                          {appliedIds.has(item.internship_id) ? "Applied" : applying === item.internship_id ? "…" : "Apply"}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Applications Tab */}
              {tab === "applications" && (
                <div className="grid gap-4">
                  {applications.length === 0 && <p className="text-slate-400 text-sm">No applications yet.</p>}
                  {applications.map((app) => (
                    <div key={app.application_id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-white text-sm">{app.title}</h3>
                        <p className="text-slate-500 text-xs mt-1">Application #{app.application_id}</p>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full border font-medium capitalize ${STATUS_STYLES[app.status] || STATUS_STYLES.applied}`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Profile Tab */}
              {tab === "profile" && (
                <div className="max-w-lg">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    {/* Avatar + header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl font-bold text-indigo-400">
                          {(profile?.name || user?.email)?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{profile?.name}</p>
                          <p className="text-slate-400 text-xs">{profile?.email}</p>
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full">
                            Student
                          </span>
                        </div>
                      </div>
                      {!editMode && (
                        <button onClick={() => setEditMode(true)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition">
                          ✏️ Edit Profile
                        </button>
                      )}
                    </div>

                    {/* View mode */}
                    {!editMode && (
                      <div className="space-y-4">
                        <hr className="border-slate-800" />
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Full name</p>
                          <p className="text-sm text-white">{profile?.name || "—"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Profile / Bio</p>
                          <p className="text-sm text-slate-300 leading-relaxed">
                            {profile?.profile || <span className="text-slate-600 italic">No bio added yet</span>}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 mb-1">Resume link</p>
                          {profile?.resume ? (
                            <a href={profile.resume} target="_blank" rel="noreferrer"
                              className="text-sm text-indigo-400 hover:text-indigo-300 underline break-all">
                              {profile.resume}
                            </a>
                          ) : (
                            <p className="text-sm text-slate-600 italic">No resume link added yet</p>
                          )}
                        </div>
                        <hr className="border-slate-800" />
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Total applications</span>
                          <span className="text-white font-medium">{applications.length}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400">Accepted</span>
                          <span className="text-emerald-400 font-medium">
                            {applications.filter(a => a.status === "accepted").length}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Edit mode */}
                    {editMode && (
                      <form onSubmit={handleProfileSave} className="space-y-4">
                        <hr className="border-slate-800" />
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Full name *</label>
                          <input
                            type="text"
                            value={profileForm.name}
                            onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                            required
                            placeholder="Your full name"
                            className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Profile / Bio</label>
                          <textarea
                            rows={4}
                            value={profileForm.profile}
                            onChange={e => setProfileForm({ ...profileForm, profile: e.target.value })}
                            placeholder="Tell companies about yourself, your skills, interests…"
                            className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">Resume link</label>
                          <input
                            type="url"
                            value={profileForm.resume}
                            onChange={e => setProfileForm({ ...profileForm, resume: e.target.value })}
                            placeholder="https://drive.google.com/your-resume"
                            className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                        </div>
                        <div className="flex gap-3 pt-1">
                          <button type="button" onClick={() => setEditMode(false)}
                            className="flex-1 py-2.5 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-800 transition">
                            Cancel
                          </button>
                          <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition disabled:opacity-60">
                            {saving ? "Saving…" : "Save Changes"}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}