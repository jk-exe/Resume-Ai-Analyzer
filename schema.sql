-- Run this in your MySQL client before starting the server

CREATE DATABASE IF NOT EXISTS auth_db;
USE auth_db;

CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)                      NOT NULL,
  email       VARCHAR(150)   UNIQUE             DEFAULT NULL,
  mobile      VARCHAR(15)    UNIQUE             DEFAULT NULL,
  password    VARCHAR(255)                      NOT NULL,
  user_type   ENUM('job_seeker', 'employer')    NOT NULL,
  created_at  TIMESTAMP                         DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT chk_contact CHECK (email IS NOT NULL OR mobile IS NOT NULL)
);
