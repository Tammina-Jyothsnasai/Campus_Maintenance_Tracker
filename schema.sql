-- ============================================================================
-- CampusCare — Smart Campus Maintenance & Facility Management Platform
-- MySQL Database Schema & Initial Demo Seed Accounts
-- ============================================================================

CREATE DATABASE IF NOT EXISTS campus_maintenance;

USE campus_maintenance;

-- 1. Users table (Students & Faculty / Maintenance Staff)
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
);

-- 2. Login activity audit table (records every Student & Faculty/Staff login)
CREATE TABLE IF NOT EXISTS login_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    role ENUM('student', 'staff') NOT NULL,
    action_type ENUM('login', 'register') NOT NULL DEFAULT 'login',
    logged_in_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_login_logs_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- 3. Maintenance requests table (existing core work-order table)
CREATE TABLE IF NOT EXISTS maintenance_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    location VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'open',
    reported_by_user_id INT NULL DEFAULT NULL,
    CONSTRAINT fk_requests_reported_by
        FOREIGN KEY (reported_by_user_id) REFERENCES users(user_id)
        ON DELETE SET NULL
);
