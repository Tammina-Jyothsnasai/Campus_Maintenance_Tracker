from flask import Blueprint, request, jsonify
from db_config import get_db_connection

post_bp = Blueprint("post_api", __name__)


@post_bp.route("/requests", methods=["POST"])
def create_request():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON"}), 400

    location = data.get("location")
    description = data.get("description")
    reported_by_user_id = data.get("reported_by_user_id")

    if not isinstance(location, str) or not location.strip() or len(location) > 100:
        return jsonify({"error": "Invalid location"}), 400

    if not isinstance(description, str) or not description.strip() or len(description) > 255:
        return jsonify({"error": "Invalid description"}), 400

    if reported_by_user_id is not None and not isinstance(reported_by_user_id, int):
        return jsonify({"error": "Invalid user reference"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        if reported_by_user_id is not None:
            cursor.execute(
                """
                INSERT INTO maintenance_requests
                (location, description, reported_by_user_id)
                VALUES (%s, %s, %s)
                """,
                (location.strip(), description.strip(), reported_by_user_id)
            )
        else:
            cursor.execute(
                """
                INSERT INTO maintenance_requests
                (location, description)
                VALUES (%s, %s)
                """,
                (location.strip(), description.strip())
            )

        conn.commit()

        request_id = cursor.lastrowid

        cursor.execute(
            "SELECT * FROM maintenance_requests WHERE request_id = %s",
            (request_id,)
        )

        result = cursor.fetchone()

        return jsonify(result), 201

    finally:
        cursor.close()
        conn.close()
