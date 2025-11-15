-- Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  user_type ENUM('resident', 'plaza', 'security') NOT NULL,
  house_number VARCHAR(10),
  plaza_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Houses table
CREATE TABLE IF NOT EXISTS houses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  block ENUM('A', 'B', 'C') NOT NULL,
  number VARCHAR(10) NOT NULL,
  resident_id INT,
  FOREIGN KEY (resident_id) REFERENCES users(id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  type ENUM('neighbor', 'security', 'plaza') NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id),
  FOREIGN KEY (receiver_id) REFERENCES users(id)
);

-- Alarms table
CREATE TABLE IF NOT EXISTS alarms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  house_id INT NOT NULL,
  type ENUM('fire', 'theft', 'medical') NOT NULL,
  status ENUM('active', 'resolved') DEFAULT 'active',
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_by INT,
  FOREIGN KEY (house_id) REFERENCES houses(id),
  FOREIGN KEY (resolved_by) REFERENCES users(id)
);

-- Visitor Requests table
CREATE TABLE IF NOT EXISTS visitor_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  house_id INT NOT NULL,
  visitor_name VARCHAR(100) NOT NULL,
  status ENUM('pending', 'approved', 'denied') DEFAULT 'pending',
  requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved_by INT,
  FOREIGN KEY (house_id) REFERENCES houses(id),
  FOREIGN KEY (approved_by) REFERENCES users(id)
); 