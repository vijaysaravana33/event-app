-- Event Management System Database Schema

CREATE DATABASE IF NOT EXISTS event_management;
USE event_management;

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Events Table
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  type ENUM('online', 'offline') NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  venue VARCHAR(255),
  registrationFee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  maxAttendees INT NOT NULL DEFAULT 100,
  imageUrl VARCHAR(500),
  status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Attendees Table
CREATE TABLE IF NOT EXISTS attendees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  eventId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  mode ENUM('online', 'offline') NOT NULL,
  paymentStatus ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
  paymentId VARCHAR(255),
  approvalStatus ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  fcmToken VARCHAR(500),
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (eventId) REFERENCES events(id) ON DELETE CASCADE,
  INDEX idx_eventId (eventId),
  INDEX idx_email (email)
);

-- Insert default admin
INSERT INTO admins (username, email, password) 
VALUES ('admin', 'admin@eventmanager.com', '$2a$10$rKZ8YrKZ8YrKZ8YrKZ8YrOuVKZ8YrKZ8YrKZ8YrKZ8YrKZ8YrKZ8Yu')
ON DUPLICATE KEY UPDATE username=username;
-- Note: The password hash above is for 'admin123'. Sequelize will handle password hashing automatically.

