import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  Settings,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  Key,
  FileText,
  LogOut,
  Lock,
  Send,
  FileSpreadsheet,
  FileUp,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  Download,
  MessageSquare,
  Home,
  Check,
  ChevronRight,
  Menu,
  X,
  Edit2
} from 'lucide-react';

const API_BASE = ''; // Same origin routing

function App() {
  const [mode, setMode] = useState(null); // 'student' | 'rep' | 'advisor' | 'ict' | null
  const [user, setUser] = useState(null); // Authenticated user info
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSemester, setActiveSemester] = useState(null);
  const [notification, setNotification] = useState(null);

  // Helper to show banners
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  useEffect(() => {
    // Check active semester
    fetch(`${API_BASE}/api/semester/active`)
      .then(res => res.json())
      .then(data => {
        if (data.semester) {
          setActiveSemester(data.semester);
        }
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 font-sans">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-lg shadow-lg text-white border transition-all transform duration-300 ${
          notification.type === 'success' ? 'bg-futo-green border-futo-green-dark' : 'bg-futo-maroon border-futo-maroon-dark'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5 mr-2" /> : <AlertTriangle className="w-5 h-5 mr-2" />}
          <span className="font-semibold text-sm">{notification.message}</span>
          <button onClick={() => setNotification(null)} className="ml-3 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <header className="bg-gradient-to-r from-futo-green-dark via-futo-green to-futo-green-accent text-white py-6 px-4 shadow-lg border-b-4 border-futo-gold">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2.5 rounded-full shadow-md text-futo-green">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">ULAS</h1>
              <p className="text-xs md:text-sm text-futo-green-light font-medium">Universal Lecture Attendance System — Federal University of Technology, Owerri</p>
            </div>
          </div>
          {activeSemester && (
            <div className="bg-futo-green-dark/60 backdrop-blur-sm px-4 py-1.5 rounded-full border border-futo-gold/30 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-futo-gold animate-pulse"></span>
              <span className="text-xs font-semibold text-futo-gold tracking-wide uppercase">{activeSemester.label}</span>
            </div>
          )}
        </div>
      </header>

      {/* Mode Selection Landing Page */}
      {mode === null && (
        <main className="flex-grow flex items-center justify-center p-4 md:p-8">
          <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Student Card */}
            <button
              onClick={() => setMode('student')}
              className="bg-white hover:bg-futo-green-light/10 text-left p-8 rounded-2xl border-2 border-gray-200 hover:border-futo-green transition-all shadow-md hover:shadow-xl flex flex-col justify-between group"
            >
              <div className="bg-futo-green/10 text-futo-green p-4 rounded-xl inline-block group-hover:bg-futo-green group-hover:text-white transition-colors duration-300">
                <Users className="w-8 h-8" />
              </div>
              <div className="mt-6">
                <h3 className="text-2xl font-bold text-futo-green-dark mb-2">👤 Student portal</h3>
                <p className="text-sm text-gray-600 leading-relaxed">Check for active attendance sessions for your department, verify rotation code, and sign attendance securely from your device.</p>
              </div>
              <div className="mt-8 flex items-center text-sm font-bold text-futo-green group-hover:translate-x-1.5 transition-transform">
                Sign Attendance <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </button>

            {/* Admin/Dashboard Selector Card */}
            <button
              onClick={() => setMode('rep')} // rep is standard entry, which redirects to login
              className="bg-white hover:bg-futo-maroon-light/10 text-left p-8 rounded-2xl border-2 border-gray-200 hover:border-futo-maroon transition-all shadow-md hover:shadow-xl flex flex-col justify-between group"
            >
              <div className="bg-futo-maroon/10 text-futo-maroon p-4 rounded-xl inline-block group-hover:bg-futo-maroon group-hover:text-white transition-colors duration-300">
                <Lock className="w-8 h-8" />
              </div>
              <div className="mt-6">
                <h3 className="text-2xl font-bold text-futo-maroon-dark mb-2">🔐 Portal Management</h3>
                <p className="text-sm text-gray-600 leading-relaxed">Administrative, Advisor, or Course Rep access. Generate codes, manage level overrides, input grades, and download spreadsheets.</p>
              </div>
              <div className="mt-8 flex items-center text-sm font-bold text-futo-maroon group-hover:translate-x-1.5 transition-transform">
                Staff & Reps Login <ChevronRight className="w-4 h-4 ml-1" />
              </div>
            </button>

          </div>
        </main>
      )}

      {/* STUDENT WORKSPACE */}
      {mode === 'student' && <StudentWorkspace setMode={setMode} activeSemester={activeSemester} showNotification={showNotification} />}

      {/* PORTAL MANAGEMENT WORKSPACE */}
      {(mode === 'rep' || mode === 'advisor' || mode === 'ict') && (
        <PortalWorkspace
          mode={mode}
          setMode={setMode}
          user={user}
          setUser={setUser}
          activeSemester={activeSemester}
          setActiveSemester={setActiveSemester}
          showNotification={showNotification}
        />
      )}

      {/* Footer */}
      <footer className="bg-futo-green-dark text-white py-4 px-4 text-center text-xs border-t border-futo-green/50">
        <p className="opacity-80">Universal Lecture Attendance System (ULAS) • FUTO • Federal University of Technology, Owerri</p>
        <p className="mt-1 text-[10px] text-futo-gold/80 font-bold uppercase tracking-wider">Made with ❤️ by SESET • EPE • 2030/2031</p>
      </footer>
    </div>
  );
}

/* =============================================================================
   STUDENT COMPONENT FLOW
   ============================================================================= */
function StudentWorkspace({ setMode, activeSemester, showNotification }) {
  const [stage, setStage] = useState('select'); // select | pick_type | code | entry | done
  const [schools, setSchools] = useState([]);
  const [depts, setDepts] = useState([]);
  const [levels, setLevels] = useState([]);

  const [selSchool, setSelSchool] = useState('');
  const [selDept, setSelDept] = useState('');
  const [selLevel, setSelLevel] = useState('');
  const [activeTypes, setActiveTypes] = useState([]);
  const [selType, setSelType] = useState('LECTURE');
  const [code, setCode] = useState('');
  const [sessionInfo, setSessionInfo] = useState(null);

  // Sign details
  const [surname, setSurname] = useState('');
  const [otherNames, setOtherNames] = useState('');
  const [matric, setMatric] = useState('');
  const [doneData, setDoneData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/structure/schools`)
      .then(res => res.json())
      .then(data => setSchools(data.schools || []))
      .catch(err => console.error(err));
  }, []);

  const handleSchoolChange = (e) => {
    const s = e.target.value;
    setSelSchool(s);
    setSelDept('');
    setSelLevel('');
    setDepts([]);
    setLevels([]);
    if (s) {
      fetch(`${API_BASE}/api/structure/departments?school=${encodeURIComponent(s)}`)
        .then(res => res.json())
        .then(data => setDepts(data.departments || []))
        .catch(err => console.error(err));
    }
  };

  const handleDeptChange = (e) => {
    const d = e.target.value;
    setSelDept(d);
    setSelLevel('');
    setLevels([]);
    if (d) {
      fetch(`${API_BASE}/api/structure/levels?school=${encodeURIComponent(selSchool)}&department=${encodeURIComponent(d)}`)
        .then(res => res.json())
        .then(data => setLevels(data.levels || []))
        .catch(err => console.error(err));
    }
  };

  const checkForAttendance = () => {
    if (!selSchool || !selDept || !selLevel) {
      showNotification('Please fill in school, department, and level.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/student/check-active-sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: selSchool, department: selDept, level: selLevel })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
        return;
      }
      if (data.active_types && data.active_types.length > 0) {
        setActiveTypes(data.active_types);
        if (data.active_types.length === 1) {
          setSelType(data.active_types[0]);
          setStage('code');
        } else {
          setStage('pick_type');
        }
      } else {
        showNotification('No active attendance sessions found for your level right now.', 'error');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network/server connectivity error', 'error');
    });
  };

  const verifyCode = (e) => {
    e.preventDefault();
    if (!code) {
      showNotification('Please enter the 4-digit rotation code.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/student/verify-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: selSchool, department: selDept, level: selLevel, att_type: selType, code })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setSessionInfo(data);
        setStage('entry');
        showNotification('Code verified successfully!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network error, please retry.', 'error');
    });
  };

  const submitAttendance = (e) => {
    e.preventDefault();
    if (!surname || !otherNames || !matric) {
      showNotification('Please fill all signing details.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/student/sign-attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        school: selSchool,
        department: selDept,
        level: selLevel,
        att_type: selType,
        surname,
        other_names: otherNames,
        matric
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setDoneData(data);
        setStage('done');
        showNotification('Attendance signed successfully!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network issue submitting attendance.', 'error');
    });
  };

  const resetAll = () => {
    setStage('select');
    setSelSchool('');
    setSelDept('');
    setSelLevel('');
    setCode('');
    setSurname('');
    setOtherNames('');
    setMatric('');
    setDoneData(null);
  };

  return (
    <main className="flex-grow max-w-2xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 border border-gray-100">

        {/* Progress Bar / Breadcrumb */}
        <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
          <button
            onClick={() => setMode(null)}
            className="text-xs font-bold text-gray-500 hover:text-futo-green flex items-center gap-1"
          >
            ← Back Home
          </button>
          <div className="flex items-center gap-1.5 text-xs font-bold text-futo-green uppercase bg-futo-green/10 px-3 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-futo-green animate-ping"></span>
            Student Verification
          </div>
        </div>

        {/* Semester constraint check */}
        {!activeSemester ? (
          <div className="text-center py-10">
            <AlertTriangle className="w-16 h-16 text-futo-gold mx-auto mb-4 animate-bounce" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Active Semester</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Attendance sign-in is not active right now. Please check back when your advisor/reps notify you.
            </p>
          </div>
        ) : (
          <div>

            {/* STAGE 1: Drodown Selections */}
            {stage === 'select' && (
              <div>
                <h3 className="text-2xl font-bold text-futo-green-dark mb-6">Select Roster</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Your School</label>
                    <select
                      value={selSchool}
                      onChange={handleSchoolChange}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                    >
                      <option value="">— select school —</option>
                      {schools.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Your Department</label>
                    <select
                      value={selDept}
                      disabled={!selSchool}
                      onChange={handleDeptChange}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none disabled:opacity-50"
                    >
                      <option value="">— select department —</option>
                      {depts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Your Level</label>
                    <select
                      value={selLevel}
                      disabled={!selDept}
                      onChange={(e) => setSelLevel(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none disabled:opacity-50"
                    >
                      <option value="">— select level —</option>
                      {levels.map(l => <option key={l} value={l}>{l}L</option>)}
                    </select>
                  </div>

                  <button
                    onClick={checkForAttendance}
                    disabled={loading}
                    className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3.5 rounded-lg text-sm transition-colors mt-6 shadow-md hover:shadow-lg disabled:opacity-50"
                  >
                    {loading ? 'Checking...' : 'Check for Attendance →'}
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 2: Pick Type */}
            {stage === 'pick_type' && (
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Multiple Classes Active</h3>
                <p className="text-sm text-gray-600 mb-6">Choose which attendance roster you want to log details into:</p>
                <div className="grid grid-cols-2 gap-4">
                  {activeTypes.includes('LECTURE') && (
                    <button
                      onClick={() => { setSelType('LECTURE'); setStage('code'); }}
                      className="bg-futo-green hover:bg-futo-green-dark text-white p-6 rounded-xl font-bold flex flex-col items-center gap-2"
                    >
                      <BookOpen className="w-8 h-8" />
                      Lecture Class
                    </button>
                  )}
                  {activeTypes.includes('PRACTICAL') && (
                    <button
                      onClick={() => { setSelType('PRACTICAL'); setStage('code'); }}
                      className="bg-futo-maroon hover:bg-futo-maroon-dark text-white p-6 rounded-xl font-bold flex flex-col items-center gap-2"
                    >
                      <Settings className="w-8 h-8" />
                      Practical Session
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STAGE 3: Rotation Code */}
            {stage === 'code' && (
              <form onSubmit={verifyCode}>
                <h3 className="text-2xl font-bold text-futo-green-dark mb-2">Security Challenge</h3>
                <p className="text-xs text-gray-600 mb-6">Enter the 4-digit code shown on your rep's screen:</p>

                <input
                  type="text"
                  maxLength={4}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 4823"
                  className="w-full text-center text-4xl font-mono tracking-[0.75rem] border border-gray-300 rounded-xl p-4 mb-6 focus:ring-2 focus:ring-futo-green outline-none bg-gray-50"
                />

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStage('select')}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold p-3 rounded-lg text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Verifying...' : 'Verify Code →'}
                  </button>
                </div>
              </form>
            )}

            {/* STAGE 4: Entry Data */}
            {stage === 'entry' && (
              <form onSubmit={submitAttendance} className="space-y-4">
                <div className="bg-futo-green-light/20 border border-futo-green/20 rounded-lg p-4 mb-4">
                  <h4 className="text-sm font-bold text-futo-green mb-1">{sessionInfo?.course_code} class is open</h4>
                  <p className="text-xs text-gray-600 font-medium">{selDept} • Level {selLevel}L ({selType})</p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Surname</label>
                  <input
                    type="text"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value.toUpperCase())}
                    placeholder="e.g. OKAFOR (Surname first)"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Other Names</label>
                  <input
                    type="text"
                    value={otherNames}
                    onChange={(e) => setOtherNames(e.target.value)}
                    placeholder="e.g. Chukwuemeka John"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Matric Number (11 digits)</label>
                  <input
                    type="text"
                    maxLength={11}
                    value={matric}
                    onChange={(e) => setMatric(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 20200123456"
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none font-mono"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3.5 rounded-lg text-sm transition-colors shadow-md hover:shadow-lg disabled:opacity-50 mt-4"
                >
                  {loading ? 'Submitting...' : '✅ Sign Attendance'}
                </button>
              </form>
            )}

            {/* STAGE 5: Done! */}
            {stage === 'done' && (
              <div className="text-center">
                <div className="w-20 h-20 bg-futo-green/10 text-futo-green rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-12 h-12" />
                </div>
                <h3 className="text-3xl font-extrabold text-futo-green-dark mb-2">Signed In</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">
                  Success! Your attendance entry has been recorded for this class.
                </p>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-left space-y-2.5 mb-6 text-sm">
                  <div className="flex justify-between border-b border-gray-200/50 pb-2">
                    <span className="font-semibold text-gray-500 text-xs uppercase">Roster</span>
                    <span className="font-bold text-gray-800">{sessionInfo?.course_code} ({selType})</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-200/50 pb-2">
                    <span className="font-semibold text-gray-500 text-xs uppercase">Student</span>
                    <span className="font-bold text-gray-800">{doneData?.student?.surname} {doneData?.student?.other_names}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-500 text-xs uppercase">Matric Number</span>
                    <span className="font-bold text-gray-800 font-mono">{doneData?.student?.matric}</span>
                  </div>
                </div>

                {doneData?.is_late && (
                  <div className="bg-futo-gold-light border border-futo-gold/30 rounded-xl p-4 mb-6 text-left flex gap-3">
                    <Clock className="w-5 h-5 text-futo-gold-dark shrink-0" />
                    <div>
                      <h4 className="text-xs font-extrabold text-futo-gold-dark uppercase tracking-wider mb-1">⏰ Marked as Late</h4>
                      <p className="text-xs text-gray-600">Your entry was compiled after the active attendance session expired. It will be reported as late in advisor exports.</p>
                    </div>
                  </div>
                )}

                {doneData?.is_concurrent && (
                  <div className="bg-futo-maroon-light border border-futo-maroon/30 rounded-xl p-4 mb-6 text-left flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-futo-maroon shrink-0" />
                    <div>
                      <h4 className="text-xs font-extrabold text-futo-maroon uppercase tracking-wider mb-1">🔀 Concurrent Signing</h4>
                      <p className="text-xs text-gray-600">Double signing on Lecture and Practical logs was compiled. A flag has been appended and flagged on advisor matrix.</p>
                    </div>
                  </div>
                )}

                <button
                  onClick={resetAll}
                  className="bg-futo-green hover:bg-futo-green-dark text-white font-bold px-6 py-3 rounded-lg text-sm transition-colors shadow"
                >
                  Start New Sign-In
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </main>
  );
}

/* =============================================================================
   PORTAL / ADMINISTRATIVE MANAGEMENT WORKSPACE
   ============================================================================= */
function PortalWorkspace({ mode, setMode, user, setUser, activeSemester, setActiveSemester, showNotification }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('rep'); // rep | advisor | ict
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('session'); // rep: session | history, advisor: reps | password | stats, ict: advisors | create_adv

  const handleLogin = (e) => {
    e.preventDefault();
    if (!username || !password) {
      showNotification('Username and password are required', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, role })
    })
    .then(res => {
      if (!res.ok) throw new Error('Unauthorized');
      return res.json();
    })
    .then(data => {
      setLoading(false);
      if (data.authenticated) {
        setUser(data.user);
        setIsLoggedIn(true);
        // set appropriate default tab
        if (role === 'rep') {
          setActiveTab('session');
        } else if (role === 'advisor') {
          setActiveTab('reps');
        } else {
          setActiveTab('advisors');
        }
        showNotification('Login successful!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Invalid username or password.', 'error');
    });
  };

  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
    setMode(null);
  };

  if (!isLoggedIn) {
    return (
      <main className="flex-grow max-w-md w-full mx-auto p-4 md:p-8 flex flex-col justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-100">

          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setMode(null)} className="text-xs font-bold text-gray-500 hover:text-futo-green">
              ← Back Home
            </button>
            <div className="text-xs font-extrabold uppercase text-futo-gold bg-futo-gold/10 px-3 py-1 rounded-full border border-futo-gold/20">
              SECURE AREA
            </div>
          </div>

          <h3 className="text-2xl font-black text-gray-800 mb-6">Portal Sign In</h3>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">Access Role</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'rep', label: 'Rep' },
                  { value: 'advisor', label: 'Advisor' },
                  { value: 'ict', label: 'ICT' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`p-2.5 text-xs font-bold rounded-lg border-2 transition-all ${
                      role === opt.value
                        ? 'border-futo-green bg-futo-green/5 text-futo-green'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. rep_csc_300"
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3.5 rounded-lg text-sm transition-colors shadow disabled:opacity-50 mt-4"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

        </div>
      </main>
    );
  }

  return (
    <div className="flex-grow flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 gap-6">

      {/* Side Navigation Bar */}
      <aside className="w-full md:w-64 bg-white rounded-xl shadow-md p-4 border border-gray-100 self-start">
        <div className="border-b border-gray-100 pb-4 mb-4 text-center md:text-left">
          <h4 className="font-extrabold text-gray-800 tracking-tight text-lg">{user?.username}</h4>
          <p className="text-xs text-gray-400 capitalize font-semibold tracking-wider mt-0.5">{role} Portal</p>
          {user?.department && (
            <div className="bg-gray-50 rounded-lg p-2.5 mt-3 border border-gray-200/50 text-left">
              <span className="block text-[9px] font-black uppercase text-gray-400 tracking-wider">Department</span>
              <span className="text-xs font-extrabold text-gray-700 leading-tight block">{user?.department}</span>
              {user?.level && <span className="inline-block bg-futo-green/10 text-futo-green text-[10px] font-bold px-2 py-0.5 rounded-full mt-1.5">{user?.level}L</span>}
            </div>
          )}
        </div>

        {/* Tab Lists */}
        <nav className="space-y-1.5">
          {role === 'rep' && (
            <>
              <TabButton active={activeTab === 'session'} onClick={() => setActiveTab('session')} icon={Clock} label="Active Session" />
              <TabButton active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={Calendar} label="Session History" />
            </>
          )}

          {role === 'advisor' && (
            <>
              <TabButton active={activeTab === 'reps'} onClick={() => setActiveTab('reps')} icon={Users} label="Course Reps" />
              <TabButton active={activeTab === 'gpa'} onClick={() => setActiveTab('gpa')} icon={FileText} label="GPA Management" />
              <TabButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} icon={RefreshCw} label="Roster Statistics" />
              <TabButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon={MessageSquare} label="Advisor Chat" />
              <TabButton active={activeTab === 'overrides'} onClick={() => setActiveTab('overrides')} icon={Settings} label="Overrides & Limits" />
              <TabButton active={activeTab === 'password'} onClick={() => setActiveTab('password')} icon={Key} label="Passcodes & Reset" />
            </>
          )}

          {role === 'ict' && (
            <>
              <TabButton active={activeTab === 'advisors'} onClick={() => setActiveTab('advisors')} icon={Users} label="All Advisors" />
              <TabButton active={activeTab === 'create_adv'} onClick={() => setActiveTab('create_adv')} icon={Plus} label="Create Advisor" />
              <TabButton active={activeTab === 'semester'} onClick={() => setActiveTab('semester')} icon={Calendar} label="Semester Sessions" />
              <TabButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="System Config" />
            </>
          )}

          <div className="border-t border-gray-100 pt-4 mt-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm font-bold text-futo-maroon hover:bg-futo-maroon-light/10 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Panel Content area */}
      <section className="flex-grow bg-white rounded-xl shadow-md p-6 border border-gray-100 min-h-[500px]">
        {role === 'rep' && <RepPanel tab={activeTab} user={user} showNotification={showNotification} />}
        {role === 'advisor' && <AdvisorPanel tab={activeTab} user={user} showNotification={showNotification} />}
        {role === 'ict' && (
          <IctPanel
            tab={activeTab}
            user={user}
            activeSemester={activeSemester}
            setActiveSemester={setActiveSemester}
            showNotification={showNotification}
          />
        )}
      </section>

    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-bold tracking-tight transition-all ${
        active
          ? 'bg-futo-green text-white shadow-md'
          : 'text-gray-600 hover:bg-gray-50'
      }`}
    >
      <Icon className="w-4.5 h-4.5" />
      {label}
    </button>
  );
}

/* =============================================================================
   REPS WORKSPACE MODULES
   ============================================================================= */
function RepPanel({ tab, user, showNotification }) {
  const [session, setSession] = useState(null);
  const [tokenLifetime, setTokenLifetime] = useState(7);
  const [courseCode, setCourseCode] = useState('');
  const [attType, setAttType] = useState('LECTURE'); // LECTURE | PRACTICAL
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  // Manual add entry states
  const [mSurname, setMSurname] = useState('');
  const [mOther, setMOther] = useState('');
  const [mMatric, setMMatric] = useState('');

  const loadSessionInfo = () => {
    fetch(`${API_BASE}/api/rep/session-info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department, level: user.level, att_type: attType })
    })
    .then(res => res.json())
    .then(data => {
      setSession(data.session);
      setTokenLifetime(data.token_lifetime || 7);
    })
    .catch(err => console.error(err));
  };

  useEffect(() => {
    loadSessionInfo();
  }, [attType]);

  // Rotates token inside loop
  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      fetch(`${API_BASE}/api/rep/rotate-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ school: user.school, department: user.department, level: user.level, att_type: attType })
      })
      .then(res => res.json())
      .then(data => {
        if (data.session) {
          setSession(data.session);
        }
      })
      .catch(err => console.error(err));
    }, 1000);
    return () => clearInterval(interval);
  }, [session, attType]);

  const handleStartSession = (e) => {
    e.preventDefault();
    if (!courseCode) {
      showNotification('Please enter a course code', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/rep/start-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        school: user.school,
        department: user.department,
        level: user.level,
        course_code: courseCode,
        username: user.username,
        att_type: attType
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setSession(data.session);
        showNotification('Attendance session successfully started!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network issue starting session', 'error');
    });
  };

  const handleManualAdd = (e) => {
    e.preventDefault();
    if (!mSurname || !mOther || !mMatric) {
      showNotification('All manual student entries are required', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/rep/manual-add-entry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        school: user.school,
        department: user.department,
        level: user.level,
        att_type: attType,
        surname: mSurname,
        other_names: mOther,
        matric: mMatric
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setSession(data.session);
        setMSurname('');
        setMOther('');
        setMMatric('');
        showNotification('Student manually added to attendance!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network connection issue', 'error');
    });
  };

  const handleDeleteEntry = (sn) => {
    if (!window.confirm('Are you sure you want to remove this student entry?')) return;
    fetch(`${API_BASE}/api/rep/delete-entry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department, level: user.level, att_type: attType, sn })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setSession(data.session);
        showNotification('Entry removed.');
      }
    });
  };

  const handleEndSession = () => {
    if (!window.confirm('Push all compiled roster logs directly to LAVA and end session?')) return;
    setLoading(true);
    fetch(`${API_BASE}/api/rep/end-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department, level: user.level, att_type: attType })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setSession(null);
        setCourseCode('');
        showNotification('Roster pushed successfully to LAVA repository database.');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Roster end operation timed out/failed.', 'error');
    });
  };

  if (tab === 'history') {
    return <RepHistoryModule user={user} />;
  }

  return (
    <div>
      {/* Session type selection toggler */}
      <div className="flex border-b border-gray-100 pb-4 mb-6">
        <button
          onClick={() => setAttType('LECTURE')}
          className={`flex-1 py-2 text-center text-sm font-bold border-b-2 transition-all ${
            attType === 'LECTURE' ? 'border-futo-green text-futo-green' : 'border-transparent text-gray-400'
          }`}
        >
          📖 Lecture Class Log
        </button>
        <button
          onClick={() => setAttType('PRACTICAL')}
          className={`flex-1 py-2 text-center text-sm font-bold border-b-2 transition-all ${
            attType === 'PRACTICAL' ? 'border-futo-maroon text-futo-maroon' : 'border-transparent text-gray-400'
          }`}
        >
          🔬 Practical Lab Log
        </button>
      </div>

      {!session ? (
        <div className="max-w-md mx-auto py-8">
          <h3 className="text-xl font-bold text-gray-800 mb-2">Start attendance session</h3>
          <p className="text-xs text-gray-500 mb-6">Start compiled signature codes logging for your level: {user?.level}L</p>

          <form onSubmit={handleStartSession} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Course Code</label>
              <input
                type="text"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                placeholder="e.g. CSC301"
                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3.5 rounded-lg text-sm shadow transition-colors disabled:opacity-50"
            >
              {loading ? 'Starting...' : '▶ Start Attendance'}
            </button>
          </form>
        </div>
      ) : (
        <div>
          <div className="flex flex-col md:flex-row items-center justify-between border border-gray-100 bg-gray-50/50 rounded-xl p-4 mb-6 gap-4">
            <div>
              <span className="inline-block bg-futo-green/10 text-futo-green text-[10px] font-black px-2.5 py-1 rounded-full mb-1">
                🟢 ACTIVE SESSION
              </span>
              <h3 className="text-xl font-extrabold text-gray-800 tracking-tight">{session.course_code}</h3>
              <p className="text-xs text-gray-400 font-medium">Started: {session.started_at ? session.started_at.substring(11, 16) : ''}</p>
            </div>

            {/* LARGE ROTATING CODE COMPONENT */}
            <div className="bg-futo-green border-4 border-futo-gold text-white px-8 py-3 rounded-2xl text-center shadow-md">
              <span className="block text-[9px] font-black tracking-widest uppercase opacity-75">Verification Code</span>
              <span className="text-4xl font-mono font-black tracking-widest">{session.token || '----'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Add manual student form */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 self-start shadow-sm">
              <h4 className="text-sm font-extrabold text-gray-800 mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-futo-green" /> Manually Add Student
              </h4>
              <form onSubmit={handleManualAdd} className="space-y-3">
                <input
                  type="text"
                  value={mSurname}
                  onChange={(e) => setMSurname(e.target.value.toUpperCase())}
                  placeholder="Surname (e.g. OKAFOR)"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none"
                  required
                />
                <input
                  type="text"
                  value={mOther}
                  onChange={(e) => setMOther(e.target.value)}
                  placeholder="Other Names"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none"
                  required
                />
                <input
                  type="text"
                  maxLength={11}
                  value={mMatric}
                  onChange={(e) => setMMatric(e.target.value.replace(/\D/g, ''))}
                  placeholder="Matric No (11 digits)"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none font-mono"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold py-2 rounded-lg text-xs transition-colors"
                >
                  {loading ? 'Adding...' : 'Add Student'}
                </button>
              </form>
            </div>

            {/* List entries in table */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-extrabold text-gray-800">
                  Registered Students ({session.entries?.length || 0})
                </h4>
                <button
                  onClick={loadSessionInfo}
                  className="p-1 rounded hover:bg-gray-100 text-gray-500"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="max-h-64 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-extrabold border-b border-gray-200">
                        <th className="p-3">S/N</th>
                        <th className="p-3">Matric</th>
                        <th className="p-3">Full Name</th>
                        <th className="p-3">Lateness</th>
                        <th className="p-3 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {session.entries && session.entries.length > 0 ? (
                        session.entries.map((entry, idx) => (
                          <tr key={entry.sn} className="border-b border-gray-100 hover:bg-gray-50/50">
                            <td className="p-3 font-semibold text-gray-400">{idx + 1}</td>
                            <td className="p-3 font-mono font-bold text-gray-700">{entry.matric}</td>
                            <td className="p-3 text-gray-800">{entry.surname} {entry.other_names}</td>
                            <td className="p-3">
                              {entry.late ? (
                                <span className="bg-futo-gold/10 text-futo-gold-dark text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">LATE</span>
                              ) : (
                                <span className="bg-futo-green/10 text-futo-green text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">ON TIME</span>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <button onClick={() => handleDeleteEntry(entry.sn)} className="p-1 rounded text-futo-maroon hover:bg-futo-maroon-light/20 transition-all">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-gray-400 font-semibold italic">No entries signed into log yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* End/Push & CSV Backup controls */}
              <div className="mt-6 flex flex-col md:flex-row gap-3">
                <a
                  href={`${API_BASE}/api/rep/download-csv-backup?school=${encodeURIComponent(user.school)}&department=${encodeURIComponent(user.department)}&level=${user.level}&att_type=${attType}`}
                  className="flex-1 bg-white hover:bg-gray-50 text-gray-800 border-2 border-gray-200 font-bold p-3 rounded-lg text-sm text-center flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <FileSpreadsheet className="w-4 h-4 text-futo-green" /> Download CSV Backup
                </a>
                <button
                  onClick={handleEndSession}
                  disabled={loading}
                  className="flex-1 bg-futo-maroon hover:bg-futo-maroon-dark text-white font-bold p-3 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors shadow"
                >
                  <FileUp className="w-4 h-4" /> {loading ? 'Processing...' : 'End & Push to LAVA'}
                </button>
              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}

function RepHistoryModule({ user }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/rep/history?username=${encodeURIComponent(user.username)}`)
      .then(res => res.json())
      .then(data => {
        setHistory(data.history || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">Roster Session History</h3>
      <p className="text-xs text-gray-400 mb-6">Archive list of semesters log uploads</p>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Loading archives...</div>
      ) : history.length > 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-extrabold border-b border-gray-200">
                <th className="p-3">Course</th>
                <th className="p-3">Level</th>
                <th className="p-3">Date</th>
                <th className="p-3">Started</th>
                <th className="p-3">No. Students</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50/50">
                  <td className="p-3 font-bold text-gray-700">{h.course_code}</td>
                  <td className="p-3 font-semibold text-gray-500">{h.level}L</td>
                  <td className="p-3 text-gray-600">{h.date}</td>
                  <td className="p-3 text-gray-600">{h.started_at}</td>
                  <td className="p-3 text-gray-800 font-bold">{h.entries}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400 italic">No past uploaded sessions logged.</div>
      )}
    </div>
  );
}


/* =============================================================================
   ADVISOR PORTAL MODULES
   ============================================================================= */
function AdvisorPanel({ tab, user, showNotification }) {
  if (tab === 'reps') return <AdvisorReps user={user} showNotification={showNotification} />;
  if (tab === 'gpa') return <AdvisorGpa user={user} showNotification={showNotification} />;
  if (tab === 'stats') return <AdvisorStats user={user} showNotification={showNotification} />;
  if (tab === 'chat') return <AdvisorChat user={user} showNotification={showNotification} />;
  if (tab === 'overrides') return <AdvisorOverrides user={user} showNotification={showNotification} />;
  if (tab === 'password') return <AdvisorPassword user={user} showNotification={showNotification} />;
  return null;
}

function AdvisorReps({ user, showNotification }) {
  const [reps, setReps] = useState([]);
  const [levels, setLevels] = useState([]);
  const [level, setLevel] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const loadReps = () => {
    fetch(`${API_BASE}/api/advisor/reps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department })
    })
    .then(res => res.json())
    .then(data => setReps(data.reps || []))
    .catch(err => console.error(err));
  };

  useEffect(() => {
    loadReps();
    fetch(`${API_BASE}/api/structure/levels?school=${encodeURIComponent(user.school)}&department=${encodeURIComponent(user.department)}`)
      .then(res => res.json())
      .then(data => {
        setLevels(data.levels || []);
        if (data.levels && data.levels.length > 0) setLevel(data.levels[0]);
      })
      .catch(err => console.error(err));
  }, []);

  const handleAddRep = (e) => {
    e.preventDefault();
    if (!username || !password || !level) {
      showNotification('Username and Password fields are required.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/advisor/create-rep`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        school: user.school,
        department: user.department,
        level,
        username,
        password,
        created_by: user.username
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        loadReps();
        showNotification('Course Rep account successfully created!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Network write issue.', 'error');
    });
  };

  const handleDeleteRep = (repU) => {
    if (!window.confirm(`Are you sure you want to delete rep account: ${repU}?`)) return;
    fetch(`${API_BASE}/api/advisor/delete-user?username=${encodeURIComponent(repU)}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        loadReps();
        showNotification('Rep account deleted.');
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <h3 className="text-xl font-bold text-gray-800 mb-2">Assigned Course Reps</h3>
        <p className="text-xs text-gray-400 mb-6">Manage authentication logins of levels reps</p>

        <div className="space-y-3">
          {reps.length > 0 ? (
            reps.map(rep => (
              <div key={rep.username} className="flex items-center justify-between border border-gray-100 rounded-xl p-4 bg-gray-50/50 hover:bg-gray-50">
                <div>
                  <span className="inline-block bg-futo-green/15 text-futo-green text-[9px] font-black px-2 py-0.5 rounded-full mb-1">
                    LEVEL {rep.level}L
                  </span>
                  <h4 className="font-extrabold text-gray-800 text-sm tracking-tight">{rep.username}</h4>
                </div>
                <button onClick={() => handleDeleteRep(rep.username)} className="p-2 text-futo-maroon rounded-lg hover:bg-futo-maroon-light/20 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400 italic bg-gray-50 rounded-xl border border-dashed border-gray-200">
              No Course Rep accounts created yet.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm self-start">
        <h4 className="text-sm font-extrabold text-gray-800 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-futo-green" /> Create Course Rep
        </h4>
        <form onSubmit={handleAddRep} className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
            >
              {levels.map(l => <option key={l} value={l}>{l}L</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. CSC300_rep"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-futo-green outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold py-2.5 rounded-lg text-xs transition-colors shadow mt-4"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

function AdvisorGpa({ user, showNotification }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Roster entries and cgpa
  const [gpaRecords, setGpaRecords] = useState([]);
  const [cgpa, setCgpa] = useState(0);
  const [assignedGpa, setAssignedGpa] = useState('0.00');

  const loadRoster = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/advisor/student-roster`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department })
    })
    .then(res => res.json())
    .then(data => {
      setStudents(data.students || []);
      setLoading(false);
    })
    .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadRoster();
  }, []);

  const fetchStudentGpa = (stud) => {
    setSelectedStudent(stud);
    fetch(`${API_BASE}/api/advisor/load-gpa?matric=${stud.matric}`)
      .then(res => res.json())
      .then(data => {
        setGpaRecords(data.records || []);
        setCgpa(data.cgpa || 0);
      });
  };

  const handleSaveGpa = (e) => {
    e.preventDefault();
    if (!selectedStudent) return;
    fetch(`${API_BASE}/api/advisor/save-gpa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        matric: selectedStudent.matric,
        gpa: assignedGpa,
        username: user.username,
        department: user.department
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        fetchStudentGpa(selectedStudent);
        showNotification('Student GPA assigned and saved!');
      }
    });
  };

  const filteredStudents = students.filter(s => {
    const q = search.toLowerCase();
    return s.full_name.toLowerCase().includes(q) || s.matric.includes(q);
  });

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">GPA Management</h3>
      <p className="text-xs text-gray-400 mb-6">Input, query and compute students CGPA metrics</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Student Selection Roster List */}
        <div className="border border-gray-200 rounded-xl p-4 self-start bg-gray-50/25">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roster..."
              className="w-full bg-white border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-xs outline-none"
            />
          </div>

          <div className="max-h-80 overflow-y-auto space-y-1">
            {filteredStudents.map(stud => (
              <button
                key={stud.matric}
                onClick={() => fetchStudentGpa(stud)}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-between ${
                  selectedStudent?.matric === stud.matric
                    ? 'bg-futo-green text-white border-futo-green'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <span>{stud.full_name}</span>
                <span className="opacity-75 font-mono">{stud.matric}</span>
              </button>
            ))}
          </div>
        </div>

        {/* GPA Editor view */}
        <div className="lg:col-span-2">
          {selectedStudent ? (
            <div className="space-y-6">

              <div className="bg-futo-green-light/20 border border-futo-green/20 rounded-xl p-5 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-futo-green-dark text-lg leading-tight">{selectedStudent.full_name}</h4>
                  <p className="text-xs text-gray-500 font-mono mt-1">Matric Number: {selectedStudent.matric} • Level: {selectedStudent.level}L</p>
                </div>

                <div className="text-center bg-white border border-futo-green/20 p-3 rounded-xl shadow-sm">
                  <span className="block text-[8px] font-black uppercase text-gray-400 tracking-wider">Current CGPA</span>
                  <span className="text-2xl font-black text-futo-green">{cgpa.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Save form */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm self-start">
                  <h5 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-4">Assign Semester GPA</h5>
                  <form onSubmit={handleSaveGpa} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">GPA Value (0.00 - 5.00)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.00"
                        max="5.00"
                        value={assignedGpa}
                        onChange={(e) => setAssignedGpa(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-sm outline-none font-bold font-mono text-center"
                        required
                      />
                    </div>
                    <button type="submit" className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold py-2.5 rounded-lg text-xs transition-colors">
                      Save GPA Entry
                    </button>
                  </form>
                </div>

                {/* History table */}
                <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                  <h5 className="text-xs font-black uppercase text-gray-500 tracking-wider mb-4">Semesters History</h5>

                  {gpaRecords.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {gpaRecords.map((rec, i) => (
                        <div key={i} className="flex justify-between items-center bg-gray-50 border border-gray-200/50 p-2.5 rounded-lg text-xs">
                          <div>
                            <span className="font-bold text-gray-700 block">{rec.semester}</span>
                            <span className="text-[10px] text-gray-400 italic">By: {rec.assigned_by}</span>
                          </div>
                          <span className="font-black font-mono text-futo-green bg-white border border-futo-green/10 px-2 py-1 rounded-md">{parseFloat(rec.gpa).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-400 italic text-xs">No GPA entries logged for this student.</div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-8 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
              <p className="text-sm text-gray-400 font-bold italic">Select a student from the department roster to manage grades.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function AdvisorStats({ user, showNotification }) {
  // Simple view
  return (
    <div className="text-center py-12">
      <h3 className="text-xl font-bold text-gray-800 mb-2">Departmental Matrix</h3>
      <p className="text-xs text-gray-500 max-w-md mx-auto mb-6">
        Scans LAVA archives for compiled student attendance logs across multiple semesters.
      </p>
      <div className="bg-futo-green-light/20 border border-futo-green/20 rounded-2xl p-8 inline-block">
        <Users className="w-12 h-12 text-futo-green mx-auto mb-4" />
        <h4 className="font-extrabold text-sm text-futo-green-dark mb-1">Roster Compilation Active</h4>
        <p className="text-xs text-gray-600">Statistics and reports matrices are kept updated automatically from pushed logs.</p>
      </div>
    </div>
  );
}

function AdvisorOverrides({ user, showNotification }) {
  const [lectureLt, setLectureLt] = useState(60);
  const [practicalLt, setPracticalLt] = useState(120);
  const [ictLectureMax, setIctLectureMax] = useState(60);
  const [ictPracticalMax, setIctPracticalMax] = useState(120);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/advisor/get-lifetime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: user.school, department: user.department, level: user.level || '300' })
    })
    .then(res => res.json())
    .then(data => {
      setLectureLt(data.overrides?.lecture_lifetime || 60);
      setPracticalLt(data.overrides?.practical_lifetime || 120);
      setIctLectureMax(data.ict_lecture_max || 60);
      setIctPracticalMax(data.ict_practical_max || 120);
    });
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    fetch(`${API_BASE}/api/advisor/save-lifetime`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        school: user.school,
        department: user.department,
        level: user.level || '300',
        lecture_lifetime: lectureLt,
        practical_lifetime: practicalLt,
        username: user.username
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.success) {
        showNotification('System lifetimes updated and saved!');
      } else {
        showNotification('Failed to update limits', 'error');
      }
    })
    .catch(() => setLoading(false));
  };

  return (
    <div className="max-w-md mx-auto">
      <h3 className="text-xl font-bold text-gray-800 mb-2">Overrides & Limits</h3>
      <p className="text-xs text-gray-400 mb-6">Override default ICT system lifetimes for your level</p>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            📖 Lecture Class Duration (Max: {ictLectureMax} min)
          </label>
          <input
            type="number"
            max={ictLectureMax}
            value={lectureLt}
            onChange={(e) => setLectureLt(parseInt(e.target.value) || 0)}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
            🔬 Practical Lab Duration (Max: {ictPracticalMax} min)
          </label>
          <input
            type="number"
            max={ictPracticalMax}
            value={practicalLt}
            onChange={(e) => setPracticalLt(parseInt(e.target.value) || 0)}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3 rounded-lg text-sm transition-colors"
        >
          {loading ? 'Saving...' : 'Save Override Config'}
        </button>
      </form>
    </div>
  );
}

function AdvisorPassword({ user, showNotification }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/advisor/update-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user.username, new_password: newPassword })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setNewPassword('');
        setConfirmPassword('');
        showNotification('Password updated successfully!');
      }
    });
  };

  return (
    <div className="max-w-md mx-auto">
      <h3 className="text-xl font-bold text-gray-800 mb-2">Change Password</h3>
      <p className="text-xs text-gray-400 mb-6">Modify secure passcodes for your advisor console</p>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3 rounded-lg text-sm transition-colors"
        >
          {loading ? 'Changing...' : 'Change Passcode'}
        </button>
      </form>
    </div>
  );
}

function AdvisorChat({ user, showNotification }) {
  const [rooms, setRooms] = useState({});
  const [selectedRoom, setSelectedRoom] = useState('global');
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/chat/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school_abbr: user.school ? user.school.substring(0,4) : 'SEET' })
    })
    .then(res => res.json())
    .then(data => setRooms(data.rooms || {}));
  }, []);

  const loadMessages = () => {
    if (!selectedRoom) return;
    fetch(`${API_BASE}/api/chat/messages?room=${selectedRoom}&username=${encodeURIComponent(user.username)}`)
      .then(res => res.json())
      .then(data => setMessages(data.messages || []));
  };

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [selectedRoom]);

  const handlePost = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    fetch(`${API_BASE}/api/chat/post`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        room: selectedRoom,
        from_user: user.username,
        display_name: `${user.username} (${user.department ? user.department.substring(0,4) : 'ADVISOR'})`,
        text: messageText
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setMessageText('');
        loadMessages();
      }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 border border-gray-200 rounded-xl overflow-hidden min-h-[450px]">

      {/* Channels List column */}
      <div className="bg-gray-50 border-r border-gray-200 p-4">
        <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-4">Chat Channels</h4>
        <div className="space-y-1">
          {Object.entries(rooms).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setSelectedRoom(id)}
              className={`w-full text-left p-2.5 rounded-lg text-xs font-bold transition-all ${
                selectedRoom === id
                  ? 'bg-futo-green text-white shadow-sm'
                  : 'text-gray-700 hover:bg-gray-200/50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages thread section */}
      <div className="md:col-span-3 flex flex-col justify-between">
        <div className="bg-gray-50/50 border-b border-gray-200 p-3 flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-gray-500">
            Channel: {rooms[selectedRoom] || selectedRoom}
          </span>
        </div>

        {/* List of bubbles */}
        <div className="flex-grow p-4 space-y-3.5 max-h-[300px] overflow-y-auto">
          {messages.length > 0 ? (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[75%] p-3 rounded-2xl ${
                  msg.from === user.username
                    ? 'bg-futo-green/10 text-gray-800 ml-auto border border-futo-green/10'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <span className="block text-[10px] font-black text-futo-green-dark/70 mb-1">{msg.display}</span>
                <p className="text-xs leading-relaxed font-medium">{msg.text}</p>
                <span className="block text-[8px] text-gray-400 text-right mt-1.5 font-bold">
                  {msg.ts ? msg.ts.substring(11, 16) : ''}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400 italic text-xs">No compiled messages in this thread yet.</div>
          )}
        </div>

        {/* Compose form */}
        <form onSubmit={handlePost} className="p-3 bg-gray-50 border-t border-gray-200 flex gap-2">
          <input
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a secure message..."
            className="flex-grow bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none"
          />
          <button type="submit" className="bg-futo-green hover:bg-futo-green-dark text-white p-2 rounded-lg">
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}


/* =============================================================================
   ICT MASTERS WORKSPACE MODULES
   ============================================================================= */
function IctPanel({ tab, user, activeSemester, setActiveSemester, showNotification }) {
  if (tab === 'advisors') return <IctAdvisors showNotification={showNotification} />;
  if (tab === 'create_adv') return <IctCreateAdvisor showNotification={showNotification} />;
  if (tab === 'semester') return <IctSemester activeSemester={activeSemester} setActiveSemester={setActiveSemester} showNotification={showNotification} />;
  if (tab === 'settings') return <IctSettings showNotification={showNotification} />;
  return null;
}

function IctAdvisors({ showNotification }) {
  const [advisors, setAdvisors] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdvisors = () => {
    fetch(`${API_BASE}/api/ict/advisors`)
      .then(res => res.json())
      .then(data => {
        setAdvisors(data.advisors || []);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadAdvisors();
  }, []);

  const handleDelete = (advU) => {
    if (!window.confirm(`Are you sure you want to remove advisor: ${advU}?`)) return;
    fetch(`${API_BASE}/api/advisor/delete-user?username=${encodeURIComponent(advU)}`, {
      method: 'DELETE'
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        loadAdvisors();
        showNotification('Advisor deleted successfully.');
      }
    });
  };

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">Registered Course Advisors</h3>
      <p className="text-xs text-gray-400 mb-6">Master view and directory of departmental advisors logins</p>

      {loading ? (
        <div className="text-center py-6 text-gray-400">Loading advisors...</div>
      ) : advisors.length > 0 ? (
        <div className="space-y-3">
          {advisors.map(adv => (
            <div key={adv.username} className="flex items-center justify-between border border-gray-100 rounded-xl p-4 bg-gray-50/50 hover:bg-gray-50">
              <div>
                <span className="inline-block bg-futo-gold/15 text-futo-gold-dark text-[9px] font-black px-2.5 py-0.5 rounded-full mb-1">
                  ADVISOR
                </span>
                <h4 className="font-extrabold text-gray-800 text-sm tracking-tight">{adv.username}</h4>
                <p className="text-xs text-gray-400 mt-1 leading-tight">{adv.department} • {adv.school}</p>
              </div>
              <button onClick={() => handleDelete(adv.username)} className="p-2 text-futo-maroon rounded-lg hover:bg-futo-maroon-light/20 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400 italic">No advisors found.</div>
      )}
    </div>
  );
}

function IctCreateAdvisor({ showNotification }) {
  const [schools, setSchools] = useState([]);
  const [depts, setDepts] = useState([]);

  const [selSchool, setSelSchool] = useState('');
  const [selDept, setSelDept] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/structure/schools`)
      .then(res => res.json())
      .then(data => setSchools(data.schools || []))
      .catch(err => console.error(err));
  }, []);

  const handleSchoolChange = (e) => {
    const s = e.target.value;
    setSelSchool(s);
    setSelDept('');
    setDepts([]);
    if (s) {
      fetch(`${API_BASE}/api/structure/departments?school=${encodeURIComponent(s)}`)
        .then(res => res.json())
        .then(data => setDepts(data.departments || []))
        .catch(err => console.error(err));
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!selSchool || !selDept || !username || !password) {
      showNotification('Please fill in all advisor registration parameters.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    fetch(`${API_BASE}/api/ict/create-advisor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ school: selSchool, department: selDept, username, password })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setSelSchool('');
        setSelDept('');
        showNotification('Course Advisor login successfully setup!');
      }
    })
    .catch(() => {
      setLoading(false);
      showNotification('Connectivity issue compiling advisor', 'error');
    });
  };

  return (
    <div className="max-w-md mx-auto">
      <h3 className="text-xl font-bold text-gray-800 mb-2">Create Advisor Account</h3>
      <p className="text-xs text-gray-400 mb-6">Enable compiled dashboards access for new advisors</p>

      <form onSubmit={handleCreate} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">School</label>
          <select
            value={selSchool}
            onChange={handleSchoolChange}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm outline-none"
            required
          >
            <option value="">— select school —</option>
            {schools.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Department</label>
          <select
            value={selDept}
            disabled={!selSchool}
            onChange={(e) => setSelDept(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm outline-none disabled:opacity-50"
            required
          >
            <option value="">— select department —</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. csc_advisor"
            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-futo-green outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3.5 rounded-lg text-sm transition-colors shadow mt-4"
        >
          {loading ? 'Creating...' : 'Register Advisor'}
        </button>
      </form>
    </div>
  );
}

function IctSemester({ activeSemester, setActiveSemester, showNotification }) {
  const [history, setHistory] = useState([]);
  const [name, setName] = useState('First Semester');
  const [session, setSession] = useState('2025/2026');
  const [loading, setLoading] = useState(false);

  const loadHistory = () => {
    fetch(`${API_BASE}/api/ict/semester/history`)
      .then(res => res.json())
      .then(data => setHistory(data.history || []));
  };

  useEffect(() => {
    loadHistory();
  }, [activeSemester]);

  const handleStart = (e) => {
    e.preventDefault();
    if (!session) return;
    setLoading(true);
    fetch(`${API_BASE}/api/ict/semester/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, session })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.error) {
        showNotification(data.error, 'error');
      } else {
        setActiveSemester({ label: `${name} ${session}` });
        showNotification('Academic semester started successfully!');
      }
    });
  };

  const handleEnd = () => {
    if (!window.confirm('Are you absolutely sure you want to archive and close this active semester session?')) return;
    setLoading(true);
    fetch(`${API_BASE}/api/ict/semester/end`, { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        setLoading(false);
        if (data.error) {
          showNotification(data.error, 'error');
        } else {
          setActiveSemester(null);
          showNotification('Semester session closed.');
        }
      });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Semester Control</h3>
        <p className="text-xs text-gray-400 mb-6">Manage active academic term sessions across the portal</p>

        {activeSemester ? (
          <div className="bg-futo-green-light/20 border border-futo-green/20 rounded-xl p-6 text-center">
            <Calendar className="w-12 h-12 text-futo-green mx-auto mb-4" />
            <h4 className="text-lg font-bold text-futo-green-dark mb-1">{activeSemester.label}</h4>
            <p className="text-xs text-gray-500 mb-6"> Roster tracking and registrations are active.</p>
            <button
              onClick={handleEnd}
              disabled={loading}
              className="bg-futo-maroon hover:bg-futo-maroon-dark text-white font-bold px-6 py-2.5 rounded-lg text-xs shadow transition-colors"
            >
              Close & Archive Semester
            </button>
          </div>
        ) : (
          <form onSubmit={handleStart} className="space-y-4 bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm">
            <h4 className="text-xs font-black uppercase text-gray-500 mb-4">Start New Semester</h4>
            <div>
              <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Semester</label>
              <select
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none font-bold"
              >
                <option value="First Semester">First Semester</option>
                <option value="Second Semester">Second Semester</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Academic Session (e.g. 2025/2026)</label>
              <input
                type="text"
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none font-bold font-mono text-center"
                placeholder="2025/2026"
                required
              />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold py-2.5 rounded-lg text-xs shadow">
              {loading ? 'Initializing...' : '▶ Start Semester'}
            </button>
          </form>
        )}
      </div>

      <div>
        <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-4">Semesters History</h4>
        {history.length > 0 ? (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {history.map((h, i) => (
              <div key={i} className="bg-white border border-gray-200 p-3 rounded-lg text-xs flex justify-between items-center shadow-sm">
                <div>
                  <span className="font-extrabold text-gray-800 block">{h.label}</span>
                  <span className="text-[10px] text-gray-400">By: {h.started_by}</span>
                </div>
                <span className="text-[10px] font-bold text-gray-400 shrink-0">{h.ended_at ? h.ended_at.substring(0, 10) : ''}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400 italic text-xs">No historical semesters archived yet.</div>
        )}
      </div>
    </div>
  );
}

function IctSettings({ showNotification }) {
  const [tokenLifetime, setTokenLifetime] = useState(7);
  const [schoolStart, setSchoolStart] = useState('08:30');
  const [schoolEnd, setSchoolEnd] = useState('18:30');
  const [lectureLt, setLectureLt] = useState(60);
  const [practicalLt, setPracticalLt] = useState(120);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/ict/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.settings) {
          setTokenLifetime(data.settings.TOKEN_LIFETIME || 7);
          setSchoolStart(data.settings.school_start || '08:30');
          setSchoolEnd(data.settings.school_end || '18:30');
          setLectureLt(data.settings.lecture_lifetime || 60);
          setPracticalLt(data.settings.practical_lifetime || 120);
        }
      });
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setLoading(true);
    fetch(`${API_BASE}/api/ict/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        TOKEN_LIFETIME: tokenLifetime,
        school_start: schoolStart,
        school_end: schoolEnd,
        lecture_lifetime: lectureLt,
        practical_lifetime: practicalLt
      })
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.success) {
        showNotification('System wide parameters successfully saved!');
      } else {
        showNotification('Failed to update config settings', 'error');
      }
    })
    .catch(() => setLoading(false));
  };

  return (
    <div className="max-w-md mx-auto">
      <h3 className="text-xl font-bold text-gray-800 mb-2">System Config</h3>
      <p className="text-xs text-gray-400 mb-6">Configure system wide properties, rotation constraints and active hours</p>

      <form onSubmit={handleSave} className="space-y-4 bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Token Lifetime (Seconds)</label>
          <input
            type="number"
            value={tokenLifetime}
            onChange={(e) => setTokenLifetime(parseInt(e.target.value) || 7)}
            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Start Hour (WAT)</label>
            <input
              type="text"
              value={schoolStart}
              onChange={(e) => setSchoolStart(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none font-mono text-center font-bold"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">End Hour (WAT)</label>
            <input
              type="text"
              value={schoolEnd}
              onChange={(e) => setSchoolEnd(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none font-mono text-center font-bold"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Lecture Limit (Minutes)</label>
          <input
            type="number"
            value={lectureLt}
            onChange={(e) => setLectureLt(parseInt(e.target.value) || 60)}
            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Practical Limit (Minutes)</label>
          <input
            type="number"
            value={practicalLt}
            onChange={(e) => setPracticalLt(parseInt(e.target.value) || 120)}
            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 text-xs outline-none"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="w-full bg-futo-green hover:bg-futo-green-dark text-white font-bold p-3 rounded-lg text-sm shadow mt-2">
          {loading ? 'Saving...' : 'Save Configuration'}
        </button>
      </form>
    </div>
  );
}

export default App;
