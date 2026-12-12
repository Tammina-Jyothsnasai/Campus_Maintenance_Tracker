from flask import Flask

from authapi.auth_api import auth_bp, ensure_auth_schema_and_seeds
from postapi.post_api import post_bp
from getapi.get_api import get_bp
from patchapi.patch_api import patch_bp

app = Flask(__name__)

# Ensure users & login_logs tables and default demo accounts exist on startup
ensure_auth_schema_and_seeds()

# Register all API blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(post_bp)
app.register_blueprint(get_bp)
app.register_blueprint(patch_bp)


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
    return response


@app.route("/")
def home():
    return "CampusCare API is Running!"


if __name__ == "__main__":
    app.run(debug=True)
