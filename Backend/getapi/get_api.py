from flask import Blueprint, request, jsonify
from db_config import get_db_connection

get_bp = Blueprint("get_api", __name__)

VALID_STATUSES = ["open", "in_progress", "resolved"]

BASE_SELECT = """
    SELECT
        m.request_id,
        m.location,
        m.description,
        m.status,
        m.reported_by_user_id,
        u.full_name AS reported_by_name,
        u.campus_id AS reported_by_campus_id
    FROM maintenance_requests m
    LEFT JOIN users u ON m.reported_by_user_id = u.user_id
"""


@get_bp.route("/requests", methods=["GET"])
def get_requests():

    status = request.args.get("status")

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        if status:
            if status not in VALID_STATUSES:
                return jsonify({"error": "Invalid status"}), 400

            cursor.execute(
                BASE_SELECT + " WHERE m.status = %s",
                (status,)
            )
        else:
            cursor.execute(BASE_SELECT)

        results = cursor.fetchall()

        return jsonify(results), 200

    finally:
        cursor.close()
        conn.close()
