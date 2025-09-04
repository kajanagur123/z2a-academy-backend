
-- Create database and tables for Z2A Academy
CREATE DATABASE IF NOT EXISTS z2a_academy;
USE z2a_academy;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  roll VARCHAR(50) UNIQUE NOT NULL,
  dob DATE NOT NULL,
  grade VARCHAR(10),
  total INT,
  percentage DECIMAL(5,2),
  pass_fail VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  subject_name VARCHAR(100),
  marks INT,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);
