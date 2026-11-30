"""
backend_app.py
Production-ready Python Flask backend for Universal Lecture Attendance System (ULAS).
Directly imports core.py and other business modules.
"""
import os
import sys
# Guarantee that the current directory is in sys.path to prevent ModuleNotFoundErrors on Windows/Python3.14
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import io
import uuid
from datetime import datetime
from flask import Flask, request, jsonify, send_file, make_response
from flask_cors import CORS

from config import get_secret
import futo_data
import core
import github_store
import chat_store

app = Flask(__name__)
# Enable CORS for frontend during development
CORS(app, supports_credentials=True)

# Simple custom secret for cookie sessions
app.secret_key = get_secret("COOKIE_SECRET", "ulas-react-super-secret-key-101")

# Ensure offline directories exist if local data directory is specified
LOCAL_DIR = os.environ.get("OFFLINE_DATA_DIR")
if LOCAL_DIR:
    os.makedirs(os.path.join(LOCAL_DIR, "ULASDATA"), exist_ok=True)
    os.makedirs(os.path.join(LOCAL_DIR, "LAVA"), exist_ok=True)
    os.makedirs(os.path.join(LOCAL_DIR, "chat_attachments"), exist_ok=True)


# ── Utility to get user IP or device ID ───────────────────────────────────────
def get_device_id():
    # Attempt to read from customized header or cookies
    dev_id = request.cookies.get("ulas_device_id") or request.headers.get("X-Device-ID")
    if not dev_id:
        # Generate one and we can return it to client to set
        dev_id = "cm_" + str(uuid.uuid4())[:12]
    return dev_id


# ── FUTO STRUCTURE DROPDOWNS ──────────────────────────────────────────────────
@app.route("/api/structure/schools", methods=["GET"])
def get_schools():
    try:
        return jsonify({"schools": futo_data.get_schools()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/structure/departments", methods=["GET"])
def get_departments():
    school = request.args.get("school")
    if not school:
        return jsonify({"error": "School is required"}), 400
    try:
        return jsonify({"departments": futo_data.get_departments(school)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/structure/levels", methods=["GET"])
def get_levels():
    school = request.args.get("school")
    department = request.args.get("department")
    if not school or not department:
        return jsonify({"error": "School and department are required"}), 400
    try:
        return jsonify({"levels": futo_data.get_levels(department, school)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── AUTHENTICATION ────────────────────────────────────────────────────────────
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")
    role = data.get("role", "rep") # 'rep' | 'advisor' | 'ict'

    if role == "ict":
        # ICT Auth
        ict_user = get_secret("ICT_USERNAME", "ict_master")
        ict_pw = get_secret("ICT_PASSWORD", "admin123")
        is_ok = core.authenticate_ict(username, password, ict_user, ict_pw)
        if is_ok:
            return jsonify({
                "authenticated": True,
                "role": "ict",
                "user": {"username": username, "role": "ict"}
            })
        return jsonify({"error": "Invalid ICT credentials"}), 401

    # Advisor or Rep Auth
    user = core.authenticate_user(username, password, role)
    if user:
        # Return user details securely (omit password hash)
        user_data = {
            "username": user.get("username"),
            "role": user.get("role"),
            "school": user.get("school"),
            "department": user.get("department"),
            "level": user.get("level")
        }
        return jsonify({
            "authenticated": True,
            "role": role,
            "user": user_data
        })
    return jsonify({"error": "Invalid credentials"}), 401


# ── ACTIVE SEMESTER CHECK ─────────────────────────────────────────────────────
@app.route("/api/semester/active", methods=["GET"])
def get_active_semester():
    sem = core.load_active_semester()
    return jsonify({"semester": sem})


# ── STUDENT ATTENDANCE FLOW ───────────────────────────────────────────────────
@app.route("/api/student/check-active-sessions", methods=["POST"])
def check_student_sessions():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")

    if not all([school, department, level]):
        return jsonify({"error": "Missing selection parameters"}), 400

    try:
        lec_sess, _ = core.load_session(school, department, level, att_type="LECTURE")
        prac_sess, _ = core.load_session(school, department, level, att_type="PRACTICAL")

        active_types = []
        if lec_sess:
            active_types.append("LECTURE")
        if prac_sess:
            active_types.append("PRACTICAL")

        return jsonify({
            "active_types": active_types,
            "lecture": bool(lec_sess),
            "practical": bool(prac_sess)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/student/verify-code", methods=["POST"])
def verify_attendance_code():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")
    code = data.get("code", "").strip()

    if not all([school, department, level, code]):
        return jsonify({"error": "Missing code validation parameters"}), 400

    try:
        fresh, _ = core.load_session(school, department, level, att_type=att_type)
        if not fresh:
            return jsonify({"error": "The attendance session has ended."}), 404

        lifetime = core.load_settings().get("TOKEN_LIFETIME", 7)
        if core.validate_token(fresh, code, lifetime):
            return jsonify({
                "success": True,
                "course_code": fresh.get("course_code"),
                "department": fresh.get("department"),
                "level": fresh.get("level")
            })
        else:
            return jsonify({"error": "Invalid or expired code."}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/student/sign-attendance", methods=["POST"])
def sign_attendance():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")
    surname = data.get("surname", "").strip().upper()
    other_names = data.get("other_names", "").strip().title()
    matric = data.get("matric", "").strip()
    device_id = data.get("device_id") or get_device_id()

    if not all([school, department, level, surname, other_names, matric]):
        return jsonify({"error": "All fields are required"}), 400

    ok_m, mm = core.validate_matric(matric)
    if not ok_m:
        return jsonify({"error": mm}), 400

    try:
        # Double check active semester
        if not core.load_active_semester():
            return jsonify({"error": "No active semester."}), 400

        # Load fresh session
        current, sha = core.load_session(school, department, level, att_type=att_type)
        if not current:
            return jsonify({"error": "Attendance ended before submission."}), 404

        # Validate stable Device ID registry
        allowed, dmsg = core.check_and_register_device(
            school, department, level, current["course_code"],
            device_id, matric, att_type=att_type
        )
        if not allowed:
            return jsonify({"error": dmsg}), 400

        # Sign attendance logic v2
        ok, msg, is_late, is_conc = core.add_entry_v2(
            current, surname, other_names, matric,
            school, department, level
        )

        if ok:
            if is_conc:
                core.flag_concurrent_in_other_session(
                    school, department, level, matric, att_type
                )

            # Persist session back to GitHub
            github_store.save_session(school, department, level, current, None, att_type=att_type)

            resp = jsonify({
                "success": True,
                "message": msg,
                "is_late": is_late,
                "is_concurrent": is_conc,
                "device_id": device_id,
                "student": {
                    "surname": surname,
                    "other_names": other_names,
                    "matric": matric,
                    "time": core.futo_now_str()
                }
            })
            # Safe cookie backup helper
            resp.set_cookie("ulas_device_id", device_id, max_age=30*24*60*60, httponly=True)
            return resp
        else:
            return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── COURSE REP DASHBOARD FLOW ─────────────────────────────────────────────────
@app.route("/api/rep/session-info", methods=["POST"])
def get_rep_session_info():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")

    if not all([school, department, level]):
        return jsonify({"error": "Missing rep department info"}), 400

    try:
        session, _ = core.load_session(school, department, level, att_type=att_type)
        settings = core.load_settings()
        return jsonify({
            "session": session,
            "token_lifetime": settings.get("TOKEN_LIFETIME", 7)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/start-session", methods=["POST"])
def start_attendance_session():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    course_code = data.get("course_code", "").strip().upper()
    username = data.get("username", "")
    att_type = data.get("att_type", "LECTURE")

    if not all([school, department, level, course_code, username]):
        return jsonify({"error": "All session start fields are required"}), 400

    # Ensure school days / hours constraints
    time_ok, time_msg = core.is_school_time()
    if not time_ok:
        return jsonify({"error": f"Outside school hours: {time_msg}"}), 400

    if not core.load_active_semester():
        return jsonify({"error": "🔒 No active semester. ICT must start a semester first."}), 400

    try:
        session, _ = core.start_session(
            school, department, level, course_code, username, att_type=att_type
        )
        return jsonify({"success": True, "session": session})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/rotate-token", methods=["POST"])
def rotate_token():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")

    try:
        session, sha = core.load_session(school, department, level, att_type=att_type)
        if not session:
            return jsonify({"error": "No active session to rotate token"}), 404

        lifetime = core.load_settings().get("TOKEN_LIFETIME", 7)
        session, refreshed = core.refresh_token(session, lifetime)

        if refreshed:
            new_sha = github_store.save_session(school, department, level, session, sha, att_type=att_type)
            return jsonify({"refreshed": True, "session": session})
        return jsonify({"refreshed": False, "session": session})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/manual-add-entry", methods=["POST"])
def manual_add_entry():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")
    surname = data.get("surname", "").strip().upper()
    other_names = data.get("other_names", "").strip().title()
    matric = data.get("matric", "").strip()

    if not all([school, department, level, surname, other_names, matric]):
        return jsonify({"error": "All details are required"}), 400

    ok_m, mm = core.validate_matric(matric)
    if not ok_m:
        return jsonify({"error": mm}), 400

    try:
        session, sha = core.load_session(school, department, level, att_type=att_type)
        if not session:
            return jsonify({"error": "No active session found"}), 404

        ok, msg, is_late, is_conc = core.add_entry_v2(
            session, surname, other_names, matric, school, department, level
        )
        if ok:
            if is_conc:
                core.flag_concurrent_in_other_session(school, department, level, matric, att_type)

            github_store.save_session(school, department, level, session, sha, att_type=att_type)
            return jsonify({"success": True, "message": msg, "session": session})
        else:
            return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/delete-entry", methods=["POST"])
def delete_entry():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")
    sn = int(data.get("sn", 0))

    try:
        session, sha = core.load_session(school, department, level, att_type=att_type)
        if not session:
            return jsonify({"error": "No active session"}), 404

        ok, dmsg = core.delete_entry(session, sn)
        if ok:
            github_store.save_session(school, department, level, session, sha, att_type=att_type)
            return jsonify({"success": True, "message": dmsg, "session": session})
        return jsonify({"error": dmsg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/end-session", methods=["POST"])
def end_session_and_push():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    att_type = data.get("att_type", "LECTURE")

    try:
        session, _ = core.load_session(school, department, level, att_type=att_type)
        if not session:
            return jsonify({"error": "No active session found"}), 404

        # Push to LAVA
        ok, p_msg = core.push_attendance_to_lava(session)
        if ok:
            # Delete active session file
            core.delete_session(school, department, level, att_type=att_type)
            return jsonify({"success": True, "message": p_msg})
        return jsonify({"error": f"Failed pushing to LAVA: {p_msg}"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/download-csv-backup", methods=["GET"])
def download_csv_backup():
    school = request.args.get("school")
    department = request.args.get("department")
    level = request.args.get("level")
    att_type = request.args.get("att_type", "LECTURE")

    try:
        session, _ = core.load_session(school, department, level, att_type=att_type)
        if not session:
            return jsonify({"error": "No active session"}), 404

        csv_text = core.session_to_csv_v2(session)
        filename = core.build_csv_filename_v2(session)

        # Send download stream
        return send_file(
            io.BytesIO(csv_text.encode()),
            mimetype="text/csv",
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/rep/history", methods=["GET"])
def get_rep_history():
    username = request.args.get("username")
    if not username:
        return jsonify({"error": "Username is required"}), 400
    try:
        history = core.load_session_history(username)
        return jsonify({"history": history})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ADVISOR PORTAL FLOW ───────────────────────────────────────────────────────
@app.route("/api/advisor/reps", methods=["POST"])
def get_advisor_reps():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    try:
        reps = core.get_reps_for_dept(school, department)
        # Format for React presentation
        return jsonify({"reps": reps})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/create-rep", methods=["POST"])
def create_rep_account():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    username = data.get("username", "").strip()
    password = data.get("password", "")
    created_by = data.get("created_by", "")

    if not all([school, department, level, username, password]):
        return jsonify({"error": "Missing parameter to create course rep account"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        ok, msg = core.create_user(username, password, "rep", school, department, level, created_by)
        if ok:
            github_store.invalidate_cache("__users")
            return jsonify({"success": True, "message": msg})
        return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/delete-user", methods=["DELETE"])
def delete_user_account():
    username = request.args.get("username")
    if not username:
        return jsonify({"error": "Username is required"}), 400
    try:
        ok = core.delete_user(username)
        if ok:
            github_store.invalidate_cache("__users")
            return jsonify({"success": True, "message": f"Successfully deleted {username}"})
        return jsonify({"error": "Failed to delete user"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/update-password", methods=["POST"])
def update_user_password():
    data = request.json or {}
    username = data.get("username")
    new_password = data.get("new_password")

    if not username or not new_password:
        return jsonify({"error": "Username and password are required"}), 400

    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        ok = core.update_password(username, new_password)
        if ok:
            github_store.invalidate_cache("__users")
            return jsonify({"success": True, "message": "Password updated successfully"})
        return jsonify({"error": "Failed to update password"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/get-abbreviation", methods=["GET"])
def get_advisor_abbrev():
    department = request.args.get("department")
    if not department:
        return jsonify({"error": "Department is required"}), 400
    try:
        abbr = core.get_dept_abbreviation(department)
        return jsonify({"abbreviation": abbr})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/save-abbreviation", methods=["POST"])
def save_advisor_abbrev():
    data = request.json or {}
    department = data.get("department")
    abbrev = data.get("abbreviation", "").strip().upper()

    if not department or not abbrev:
        return jsonify({"error": "Department and abbreviation are required"}), 400

    if not abbrev.isalpha():
        return jsonify({"error": "Abbreviation must be alphabet letters only"}), 400

    try:
        ok = core.set_dept_abbreviation(department, abbrev)
        if ok:
            github_store.invalidate_cache("__settings")
            return jsonify({"success": True})
        return jsonify({"error": "Save failed"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ADVISOR TIMERS OVERRIDES ──────────────────────────────────────────────────
@app.route("/api/advisor/get-lifetime", methods=["POST"])
def get_lifetime_settings():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")

    try:
        adv_lt = core.load_advisor_lifetime(school, department, level)
        settings = core.load_settings()

        return jsonify({
            "overrides": adv_lt,
            "ict_lecture_max": int(settings.get("lecture_lifetime", 60)),
            "ict_practical_max": int(settings.get("practical_lifetime", 120))
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/save-lifetime", methods=["POST"])
def save_lifetime_settings():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    lecture_lt = int(data.get("lecture_lifetime", 60))
    practical_lt = int(data.get("practical_lifetime", 120))
    username = data.get("username", "")

    try:
        new_lt = {
            "lecture_lifetime": lecture_lt,
            "practical_lifetime": practical_lt,
            "set_by": username
        }
        ok = core.save_advisor_lifetime(school, department, level, new_lt)
        if ok:
            return jsonify({"success": True})
        return jsonify({"error": "Failed to save advisor lifetimes"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ADVISOR GPA MANAGEMENT ────────────────────────────────────────────────────
@app.route("/api/advisor/student-roster", methods=["POST"])
def get_gpa_roster():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")

    try:
        # Resolve distinct student matric numbers and metadata from pushed LAVA files
        students = core.get_dept_students(school, department)
        return jsonify({"students": students})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/load-gpa", methods=["GET"])
def get_student_gpa():
    matric = request.args.get("matric")
    if not matric:
        return jsonify({"error": "Matric is required"}), 400
    try:
        records = core.load_student_gpa(matric)
        cgpa = core.compute_cgpa(records)
        return jsonify({"records": records, "cgpa": cgpa})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/advisor/save-gpa", methods=["POST"])
def save_student_gpa():
    data = request.json or {}
    matric = data.get("matric")
    gpa_value = float(data.get("gpa", 0.0))
    username = data.get("username")
    department = data.get("department")
    semester_label = data.get("semester_label") # optional override for history

    if not matric or not username or not department:
        return jsonify({"error": "Missing GPA parameters"}), 400

    try:
        if semester_label:
            ok, msg = core.assign_gpa_for_semester(matric, gpa_value, username, department, semester_label)
        else:
            ok, msg = core.assign_semester_gpa(matric, gpa_value, username, department)

        if ok:
            return jsonify({"success": True, "message": msg})
        return jsonify({"error": msg}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ADVISOR DEPT STATS & MATRIX ───────────────────────────────────────────────
@app.route("/api/advisor/load-statistics", methods=["POST"])
def load_dept_statistics():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    level = data.get("level")
    session = data.get("session")
    sem_choice = data.get("sem_choice") # "First Semester" | "Second Semester" | "Both Semesters"

    # For simplicity, we implement a robust local scan of files or read online.
    # To prevent huge API overhead and timeout on Wasmer/API, we can run optimized LAVA scans.
    # We will build a cached scan list of attendances.
    try:
        # Load the structure abbreviations
        dept_abbr = core.get_dept_abbreviation(department)
        school_abbr = futo_data.get_school_abbr(school)
        file_prefix = f"{school_abbr}{dept_abbr}{level}"

        # Get active + archive semesters
        sems = core.get_semesters_for_session(session)
        if sem_choice != "Both Semesters":
            sems = [s for s in sems if s.get("name", "").lower().startswith(sem_choice.split()[0].lower())]

        # Let's read from the LAVA folder schema and compile students
        students = core.get_dept_students(school, department)
        return jsonify({
            "students": students,
            "session": session,
            "sem_choice": sem_choice,
            "level": level,
            "prefix": file_prefix
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ICT CONSOLE CHANNELS ──────────────────────────────────────────────────────
@app.route("/api/ict/advisors", methods=["GET"])
def get_all_advisors():
    try:
        advisors = core.get_all_advisors()
        return jsonify({"advisors": advisors})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ict/create-advisor", methods=["POST"])
def create_advisor():
    data = request.json or {}
    school = data.get("school")
    department = data.get("department")
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not all([school, department, username, password]):
        return jsonify({"error": "All creation fields are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    try:
        ok, msg = core.create_user(username, password, "advisor", school, department, None, "ICT")
        if ok:
            github_store.invalidate_cache("__users")
            return jsonify({"success": True, "message": msg})
        return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ict/settings", methods=["GET", "POST"])
def system_settings():
    if request.method == "POST":
        data = request.json or {}
        try:
            settings = core.load_settings()
            for key in ["TOKEN_LIFETIME", "school_days", "school_start", "school_end",
                        "lecture_lifetime", "lecture_action", "practical_lifetime", "practical_action"]:
                if key in data:
                    settings[key] = data[key]

            ok = core.save_settings(settings)
            if ok:
                github_store.invalidate_cache("__settings")
                return jsonify({"success": True, "settings": settings})
            return jsonify({"error": "Failed saving to GitHub"}), 500
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    # GET
    try:
        return jsonify({"settings": core.load_settings()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ict/semester/start", methods=["POST"])
def start_semester():
    data = request.json or {}
    name = data.get("name") # "First Semester" | "Second Semester"
    session = data.get("session") # e.g. 2025/2026
    username = data.get("username", "ict_master")

    if not name or not session:
        return jsonify({"error": "Semester and session are required"}), 400

    try:
        ok, msg = core.start_semester(name, session, username)
        if ok:
            return jsonify({"success": True, "message": msg})
        return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ict/semester/end", methods=["POST"])
def end_semester():
    data = request.json or {}
    username = data.get("username", "ict_master")
    try:
        ok, msg = core.end_semester(username)
        if ok:
            return jsonify({"success": True, "message": msg})
        return jsonify({"error": msg}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ict/semester/history", methods=["GET"])
def get_semester_history():
    try:
        return jsonify({"history": core.load_semester_history()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── ADVISOR CHAT CONSOLE ──────────────────────────────────────────────────────
@app.route("/api/chat/rooms", methods=["POST"])
def get_chat_rooms():
    data = request.json or {}
    school_abbr = data.get("school_abbr", "")
    try:
        rooms = chat_store.all_rooms_for_advisor(school_abbr)
        return jsonify({"rooms": rooms})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/chat/messages", methods=["GET"])
def get_chat_messages():
    room = request.args.get("room")
    username = request.args.get("username") # to mark read
    if not room:
        return jsonify({"error": "Room is required"}), 400

    try:
        messages, _ = chat_store.load_room(room)
        if username:
            chat_store.mark_read(username, room)
        return jsonify({"messages": messages})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/chat/post", methods=["POST"])
def post_chat_message():
    data = request.json or {}
    room = data.get("room")
    from_user = data.get("from_user")
    display_name = data.get("display_name")
    text = data.get("text", "")
    file_info = data.get("file_info") # optional {name, url, mime, size_kb}

    if not room or not from_user or not display_name:
        return jsonify({"error": "Missing message metadata"}), 400

    try:
        ok = chat_store.post_message(room, from_user, display_name, text, file_info)
        if ok:
            return jsonify({"success": True})
        return jsonify({"error": "Failed sending message"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/chat/delete-message", methods=["DELETE"])
def delete_chat_message():
    room = request.args.get("room")
    msg_id = request.args.get("msg_id")
    username = request.args.get("username")

    if not all([room, msg_id, username]):
        return jsonify({"error": "Missing parameters for message deletion"}), 400

    try:
        ok = chat_store.delete_message(room, msg_id, username)
        if ok:
            return jsonify({"success": True})
        return jsonify({"error": "Failed or unauthorized to delete message"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/chat/unread", methods=["GET"])
def get_unread_messages():
    username = request.args.get("username")
    if not username:
        return jsonify({"error": "Username is required"}), 400
    try:
        unread_counts = chat_store.get_unread(username)
        return jsonify({"unread": unread_counts})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/chat/upload", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    f = request.files["file"]
    filename = secure_filename_local(f.filename)
    # Unique prefix to prevent clashes
    unique_filename = f"{int(datetime.now().timestamp())}_{filename}"
    file_bytes = f.read()
    mime = f.content_type or "application/octet-stream"

    try:
        url = github_store.upload_chat_file(unique_filename, file_bytes, mime)
        if url:
            return jsonify({
                "success": True,
                "file_info": {
                    "name": filename,
                    "url": url,
                    "mime": mime,
                    "size_kb": round(len(file_bytes) / 1024, 2)
                }
            })
        return jsonify({"error": "Upload failed"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Endpoint to serve chat attachments in offline mode
@app.route("/api/chat/attachments/<filename>", methods=["GET"])
def get_chat_attachment(filename):
    root = LOCAL_DIR or "offline_data"
    full_path = os.path.join(root, "chat_attachments", filename)
    if not os.path.exists(full_path):
        return jsonify({"error": "Attachment not found"}), 404
    return send_file(full_path)


def secure_filename_local(filename: str) -> str:
    # simple local sanitization
    return filename.replace("..", "").replace("/", "").replace("\\", "").replace(" ", "_")


# Fallback routing to support SPA (Single Page Application) frontend routing in React
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react_app(path):
    if path.startswith("api/"):
        return jsonify({"error": "API route not found"}), 404

    # Try serving from standard dist folder
    dist_dir = os.path.join(os.path.dirname(__file__), "dist")
    if not os.path.exists(dist_dir):
        # Fallback if react app is not compiled yet
        return "<h3>Universal Lecture Attendance System (ULAS) Flask Server is Running!</h3><p>Compiled React assets were not detected in the <code>/dist</code> folder. Run <code>npm run build</code> in the frontend workspace to render the clean UI dashboard.</p>"

    target_file = os.path.join(dist_dir, path)
    if os.path.exists(target_file) and os.path.isfile(target_file):
        return send_file(target_file)

    return send_file(os.path.join(dist_dir, "index.html"))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
