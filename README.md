# Campus Maintenance Tracker

## Project Description
Campus Maintenance Tracker is a REST API application developed using Python, Flask, and MySQL. It helps students report maintenance issues within a college campus and allows maintenance staff to manage and update those requests.

## Technologies Used
- Python
- Flask
- MySQL
- MySQL Connector
- Postman
- Git and GitHub

## Project Structure
- `Backend/app.py` – Main Flask application.
- `Backend/db_config.py` – MySQL database connection.
- `Backend/schema.sql` – Database and table creation script.
- `Backend/postapi/` – API for creating maintenance requests.
- `Backend/getapi/` – API for retrieving and filtering requests.
- `Backend/patchapi/` – API for updating request status.

## Database
Database name: `campus_maintenance`

Table name: `maintenance_requests`

Fields:
- request_id
- location
- description
- status

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/requests` | Create a maintenance request |
| GET | `/requests` | Retrieve all requests |
| GET | `/requests?status=open` | Filter requests by status |
| PATCH | `/requests/<request_id>/status` | Update request status |

## Valid Status Values
- open
- in_progress
- resolved

## How to Run the Project

1. Install the required packages:
   `pip install -r requirements.txt`
2. Configure MySQL credentials in `Backend/.env`.
3. Create the database and table using `Backend/schema.sql`.
4. Open the Backend folder in the terminal.
5. Run:
   `python app.py`
6. Test the API using Postman at `http://127.0.0.1:5000`.

## API Testing
The APIs are tested using Postman for successful requests, status filtering, validation errors, and missing request IDs.

## Author
Campus Maintenance Tracker Project
