
from flask import Blueprint, request, jsonify
from db_config import get_db_connection

patch_bp = Blueprint("patch_api", __name__)

VALID_STATUSES = ["open", "in_progress", "resolved"]


@patch_bp.route("/requests/<int:request_id>/status", methods=["PATCH"])
def update_status(request_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    status = data.get("status")

    if not isinstance(status, str) or status not in VALID_STATUSES:
        return jsonify({"error": "Invalid status"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM maintenance_requests WHERE request_id = %s",
            (request_id,)
        )

        existing = cursor.fetchone()

        if existing is None:
            return jsonify({"error": "Request not found"}), 404

        cursor.execute(
            """
            UPDATE maintenance_requests
            SET status = %s
            WHERE request_id = %s
            """,
            (status, request_id)
        )

        conn.commit()

        cursor.execute(
            "SELECT * FROM maintenance_requests WHERE request_id = %s",
            (request_id,)
        )

        result = cursor.fetchone()

        return jsonify(result), 200

    finally:
        cursor.close()
        conn.close()
