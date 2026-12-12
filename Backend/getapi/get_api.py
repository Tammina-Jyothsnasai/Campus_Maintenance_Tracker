
from flask import Blueprint, request, jsonify
from db_config import get_db_connection

get_bp = Blueprint("get_api", __name__)

VALID_STATUSES = ["open", "in_progress", "resolved"]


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
                "SELECT * FROM maintenance_requests WHERE status = %s",
                (status,)
            )
        else:
            cursor.execute(
                "SELECT * FROM maintenance_requests"
            )

        results = cursor.fetchall()

        return jsonify(results), 200

    finally:
        cursor.close()
        conn.close()
