
from flask import Flask

from postapi.post_api import post_bp
from getapi.get_api import get_bp
from patchapi.patch_api import patch_bp

app = Flask(__name__)

# Register all API blueprints
app.register_blueprint(post_bp)
app.register_blueprint(get_bp)
app.register_blueprint(patch_bp)


@app.route("/")
def home():
    return "Campus Maintenance Tracker API is Running!"


if __name__ == "__main__":
    app.run(debug=True)
