from flask import Blueprint, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash
from db_config import get_db_connection

auth_bp = Blueprint("auth_api", __name__)

VALID_ROLES = ["student", "staff"]

DEMO_SEED_ACCOUNTS = [
    {
        "full_name": "Aarav Sharma",
        "email": "aarav.student@campuscare.edu",
        "password": "Student@123",
        "role": "student",
        "department": "Computer Science & Engineering",
        "campus_id": "STU-2026-1042",
    },
    {
        "full_name": "Priya Verma",
        "email": "priya.student@campuscare.edu",
        "password": "Student@123",
        "role": "student",
        "department": "Electronics & Communication",
        "campus_id": "STU-2026-1108",
    },
    {
        "full_name": "Dr. Meera Nair",
        "email": "meera.faculty@campuscare.edu",
        "password": "Staff@123",
        "role": "staff",
        "department": "Campus Facilities & Engineering",
        "campus_id": "FAC-OPS-018",
    },
    {
        "full_name": "Rajesh Kumar",
        "email": "rajesh.staff@campuscare.edu",
        "password": "Staff@123",
        "role": "staff",
        "department": "Electrical & HVAC Maintenance",
        "campus_id": "FAC-TECH-042",
    },
]


def _serialize_user(row: dict) -> dict:
    created_at = row.get("created_at")
    last_login_at = row.get("last_login_at")
    return {
        "user_id": row["user_id"],
        "full_name": row["full_name"],
        "email": row["email"],
        "role": row["role"],
        "department": row["department"],
        "campus_id": row["campus_id"],
        "created_at": created_at.isoformat() if hasattr(created_at, "isoformat") else created_at,
        "last_login_at": (
            last_login_at.isoformat() if hasattr(last_login_at, "isoformat") else last_login_at
        ),
    }


def ensure_auth_schema_and_seeds():
    """Ensure users and login_logs tables exist and seed initial CampusCare accounts."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                user_id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(100) NOT NULL,
                email VARCHAR(150) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                role ENUM('student', 'staff') NOT NULL,
                department VARCHAR(100) NOT NULL DEFAULT 'General',
                campus_id VARCHAR(50) NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                last_login_at TIMESTAMP NULL DEFAULT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS login_logs (
                log_id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                role ENUM('student', 'staff') NOT NULL,
                action_type ENUM('login', 'register') NOT NULL DEFAULT 'login',
                logged_in_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_login_logs_user
                    FOREIGN KEY (user_id) REFERENCES users(user_id)
                    ON DELETE CASCADE
            )
            """
        )

        # Safely add reported_by_user_id column to maintenance_requests if missing
        cursor.execute(
            """
            SELECT COUNT(*) AS col_count
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'maintenance_requests'
              AND COLUMN_NAME = 'reported_by_user_id'
            """
        )
        col_row = cursor.fetchone()
        if col_row and col_row["col_count"] == 0:
            cursor.execute(
                """
                ALTER TABLE maintenance_requests
                ADD COLUMN reported_by_user_id INT NULL DEFAULT NULL
                """
            )

        for account in DEMO_SEED_ACCOUNTS:
            cursor.execute("SELECT user_id FROM users WHERE email = %s", (account["email"],))
            if cursor.fetchone() is None:
                cursor.execute(
                    """
                    INSERT INTO users (full_name, email, password_hash, role, department, campus_id)
                    VALUES (%s, %s, %s, %s, %s, %s)
                    """,
                    (
                        account["full_name"],
                        account["email"],
                        generate_password_hash(account["password"]),
                        account["role"],
                        account["department"],
                        account["campus_id"],
                    ),
                )

        conn.commit()
    finally:
        cursor.close()
        conn.close()


@auth_bp.route("/auth/demo-accounts", methods=["GET"])
def get_demo_accounts():
    return jsonify(DEMO_SEED_ACCOUNTS), 200


@auth_bp.route("/auth/register", methods=["POST"])
def register_user():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    full_name = data.get("full_name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")
    department = data.get("department") or (
        "Undergraduate Studies" if role == "student" else "Facilities Operations"
    )
    campus_id = data.get("campus_id")

    if not isinstance(full_name, str) or not full_name.strip() or len(full_name.strip()) > 100:
        return jsonify({"error": "Please enter a valid full name (max 100 characters)."}), 400

    if (
        not isinstance(email, str)
        or "@" not in email
        or "." not in email.split("@")[-1]
        or len(email.strip()) > 150
    ):
        return jsonify({"error": "Please enter a valid campus email address."}), 400

    if not isinstance(password, str) or len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long."}), 400

    if not isinstance(role, str) or role not in VALID_ROLES:
        return jsonify({"error": "Role must be 'student' or 'staff'."}), 400

    clean_email = email.strip().lower()
    clean_name = full_name.strip()
    clean_dept = str(department).strip()[:100] or "General"
    clean_campus_id = (
        str(campus_id).strip()[:50]
        if isinstance(campus_id, str) and campus_id.strip()
        else ("STU-NEW" if role == "student" else "FAC-NEW")
    )

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT user_id FROM users WHERE email = %s", (clean_email,))
        if cursor.fetchone() is not None:
            return jsonify({"error": "An account with this campus email already exists."}), 409

        cursor.execute(
            """
            INSERT INTO users
                (full_name, email, password_hash, role, department, campus_id, last_login_at)
            VALUES (%s, %s, %s, %s, %s, %s, CURRENT_TIMESTAMP)
            """,
            (
                clean_name,
                clean_email,
                generate_password_hash(password),
                role,
                clean_dept,
                clean_campus_id,
            ),
        )
        new_user_id = cursor.lastrowid

        if clean_campus_id in ("STU-NEW", "FAC-NEW"):
            generated_id = f"{'STU' if role == 'student' else 'FAC'}-2026-{1000 + new_user_id}"
            cursor.execute(
                "UPDATE users SET campus_id = %s WHERE user_id = %s",
                (generated_id, new_user_id),
            )

        cursor.execute(
            """
            INSERT INTO login_logs (user_id, role, action_type)
            VALUES (%s, %s, 'register')
            """,
            (new_user_id, role),
        )
        conn.commit()

        cursor.execute("SELECT * FROM users WHERE user_id = %s", (new_user_id,))
        user_row = cursor.fetchone()
        return jsonify({"user": _serialize_user(user_row)}), 201
    finally:
        cursor.close()
        conn.close()


@auth_bp.route("/auth/login", methods=["POST"])
def login_user():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    email = data.get("email")
    password = data.get("password")
    requested_role = data.get("role")

    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Campus email is required."}), 400

    if not isinstance(password, str) or not password:
        return jsonify({"error": "Password is required."}), 400

    if requested_role is not None and requested_role not in VALID_ROLES:
        return jsonify({"error": "Invalid role selected."}), 400

    clean_email = email.strip().lower()

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM users WHERE email = %s", (clean_email,))
        user_row = cursor.fetchone()

        if user_row is None or not check_password_hash(user_row["password_hash"], password):
            return jsonify({"error": "Invalid email or password."}), 401

        if requested_role and user_row["role"] != requested_role:
            actual_label = "Faculty / Maintenance Staff" if user_row["role"] == "staff" else "Student"
            return (
                jsonify(
                    {
                        "error": f"This account is registered as {actual_label}. Please select that role to sign in."
                    }
                ),
                403,
            )

        cursor.execute(
            "UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE user_id = %s",
            (user_row["user_id"],),
        )
        cursor.execute(
            """
            INSERT INTO login_logs (user_id, role, action_type)
            VALUES (%s, %s, 'login')
            """,
            (user_row["user_id"], user_row["role"]),
        )
        conn.commit()

        cursor.execute("SELECT * FROM users WHERE user_id = %s", (user_row["user_id"],))
        updated_user = cursor.fetchone()
        return jsonify({"user": _serialize_user(updated_user)}), 200
    finally:
        cursor.close()
        conn.close()


@auth_bp.route("/auth/activity", methods=["GET"])
def get_auth_activity():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(
            """
            SELECT
                l.log_id,
                l.user_id,
                l.role,
                l.action_type,
                l.logged_in_at,
                u.full_name,
                u.email,
                u.department,
                u.campus_id
            FROM login_logs l
            INNER JOIN users u ON l.user_id = u.user_id
            ORDER BY l.log_id DESC
            LIMIT 25
            """
        )
        logs = cursor.fetchall()
        for entry in logs:
            if hasattr(entry.get("logged_in_at"), "isoformat"):
                entry["logged_in_at"] = entry["logged_in_at"].isoformat()

        cursor.execute(
            """
            SELECT user_id, full_name, email, role, department, campus_id, created_at, last_login_at
            FROM users
            ORDER BY COALESCE(last_login_at, created_at) DESC
            """
        )
        users = [_serialize_user(row) for row in cursor.fetchall()]

        return jsonify({"logs": logs, "users": users}), 200
    finally:
        cursor.close()
        conn.close()
