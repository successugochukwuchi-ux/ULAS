"""
run_offline.py
Zero-config offline runner for the FUTO Attendance React + Flask Web application.
This spins up the backend server in 100% offline local demo mode.
All data is stored directly in local folders on the user's hard drive inside `offline_data/`.
"""
from __future__ import annotations
import os
import sys
import subprocess

# Ensure we are in the root directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Define local folder locations
LOCAL_DATA_DIR = os.path.join(os.getcwd(), "offline_data")
os.makedirs(os.path.join(LOCAL_DATA_DIR, "ULASDATA"), exist_ok=True)
os.makedirs(os.path.join(LOCAL_DATA_DIR, "LAVA"), exist_ok=True)

# Helper to auto-install missing packages for a seamless user experience
def ensure_dependencies():
    required_packages = ["flask", "flask-cors"]
    for pkg in required_packages:
        try:
            __import__(pkg.replace("-", "_"))
        except ImportError:
            print(f"Installing missing package '{pkg}' for offline mode...")
            try:
                subprocess.run([sys.executable, "-m", "pip", "install", pkg], check=True)
            except Exception as e:
                print(f"Warning: could not install '{pkg}' automatically. Please run: pip install {pkg}")

# Seed basic data so the local application works with offline users out-of-the-box
def seed_offline_data():
    ulasdata_dir = os.path.join(LOCAL_DATA_DIR, "ULASDATA")

    # Ensure users.json exists with default logins
    users_path = os.path.join(ulasdata_dir, "data", "users.json")
    if not os.path.exists(users_path):
        os.makedirs(os.path.dirname(users_path), exist_ok=True)
        import json
        import hashlib

        # Hash 'password123'
        pw_hash = hashlib.sha256("password123".encode()).hexdigest()

        seeded_users = {
            "rep_seet": {
                "username": "rep_seet",
                "password_hash": pw_hash,
                "role": "rep",
                "school": "School of Engineering and Engineering Technology (SEET)",
                "department": "Civil Engineering",
                "level": "300",
                "created_by": "ICT",
                "created_at": "2026-07-26 12:00:00"
            },
            "adv_seet": {
                "username": "adv_seet",
                "password_hash": pw_hash,
                "role": "advisor",
                "school": "School of Engineering and Engineering Technology (SEET)",
                "department": "Civil Engineering",
                "level": None,
                "created_by": "ICT",
                "created_at": "2026-07-26 12:00:00"
            }
        }
        with open(users_path, "w") as f:
            json.dump(seeded_users, f, indent=2)

    # Ensure active semester exists
    sem_path = os.path.join(ulasdata_dir, "semesters", "active.json")
    if not os.path.exists(sem_path):
        os.makedirs(os.path.dirname(sem_path), exist_ok=True)
        import json
        seeded_sem = {
            "name": "First Semester",
            "session": "2025/2026",
            "label": "First Semester 2025/2026",
            "started_at": "2026-07-26 12:00:00",
            "started_by": "ict_master"
        }
        with open(sem_path, "w") as f:
            json.dump(seeded_sem, f, indent=2)

print("---------------------------------------------------------------")
print("🎓 Starting ULAS — Universal Lecture Attendance System (Offline Demo)")
print("---------------------------------------------------------------")
print("Ensuring local Python dependencies are installed...")
ensure_dependencies()

print("\nSeeding offline database folders...")
seed_offline_data()

# Inject the environment variables
os.environ["FORCE_OFFLINE"] = "true"
os.environ["OFFLINE_DATA_DIR"] = LOCAL_DATA_DIR
os.environ["COOKIE_SECRET"] = "ulas-demo-secret-key-offline-mode"

print(f"✔ Offline directories initialized: {LOCAL_DATA_DIR}")
print("✔ Seeded demo accounts:")
print("  - ICT Master: ict_master / admin123")
print("  - Course Advisor: adv_seet / password123")
print("  - Course Rep: rep_seet / password123")
print("---------------------------------------------------------------")
print("Spinnning up the local offline Flask web server on port 5000...")
print("Open http://localhost:5000 in your browser to view the clean UI dashboard.")
print("---------------------------------------------------------------")

try:
    # Run the compiled Flask server
    subprocess.run([sys.executable, "backend_app.py"], check=True)
except KeyboardInterrupt:
    print("\nOffline server shutdown successfully.")
