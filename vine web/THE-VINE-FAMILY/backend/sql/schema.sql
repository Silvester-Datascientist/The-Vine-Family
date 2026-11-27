-- ============================================================
-- THE VINE FAMILY 🌿 - Complete Database Schema
-- Christian Union Fellowship Management System
-- Cooperative University of Kenya
-- ============================================================

CREATE DATABASE IF NOT EXISTS vine_family_db;
USE vine_family_db;

-- ===== USERS TABLE =====
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','mentor','member') DEFAULT 'member',
  phone VARCHAR(20),
  photo VARCHAR(255) DEFAULT 'default.png',
  bio TEXT,
  course VARCHAR(100),
  year_of_study VARCHAR(20),
  favorite_verse TEXT,
  skills TEXT,
  ministry TEXT,
  social_whatsapp VARCHAR(100),
  social_instagram VARCHAR(100),
  social_twitter VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ===== MEMBERS TABLE =====
CREATE TABLE IF NOT EXISTS members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(50) NOT NULL,
  bio TEXT,
  course VARCHAR(100),
  favorite_verse TEXT,
  skills TEXT,
  ministry TEXT,
  photo VARCHAR(255) DEFAULT 'default.png',
  social_whatsapp VARCHAR(100),
  social_instagram VARCHAR(100),
  social_email VARCHAR(100),
  is_featured BOOLEAN DEFAULT FALSE,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== GALLERY TABLE =====
CREATE TABLE IF NOT EXISTS gallery (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200),
  image VARCHAR(255) NOT NULL,
  caption TEXT,
  category VARCHAR(50) DEFAULT 'general',
  uploaded_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== TESTIMONIES TABLE =====
CREATE TABLE IF NOT EXISTS testimonies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  testimony TEXT NOT NULL,
  photo VARCHAR(255) DEFAULT 'default.png',
  is_approved BOOLEAN DEFAULT FALSE,
  likes INT DEFAULT 0,
  submitted_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== CONTACT MESSAGES TABLE =====
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  subject VARCHAR(200),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  is_replied BOOLEAN DEFAULT FALSE,
  reply TEXT,
  replied_by INT,
  replied_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (replied_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== PRAYER REQUESTS TABLE =====
CREATE TABLE IF NOT EXISTS prayer_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  email VARCHAR(100),
  request TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT FALSE,
  is_prayed BOOLEAN DEFAULT FALSE,
  prayed_by INT,
  submitted_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== EVENTS TABLE =====
CREATE TABLE IF NOT EXISTS events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  event_date DATE NOT NULL,
  event_time TIME,
  location VARCHAR(200),
  category VARCHAR(50) DEFAULT 'general',
  image VARCHAR(255) DEFAULT 'default.png',
  max_attendees INT DEFAULT 0,
  created_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== EVENT RSVPs TABLE =====
CREATE TABLE IF NOT EXISTS event_rsvps (
  id INT PRIMARY KEY AUTO_INCREMENT,
  event_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  status ENUM('attending','maybe','not_attending') DEFAULT 'attending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- ===== DEVOTIONS TABLE =====
CREATE TABLE IF NOT EXISTS devotions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  verse VARCHAR(200),
  content TEXT NOT NULL,
  author VARCHAR(100),
  posted_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== ANNOUNCEMENTS TABLE =====
CREATE TABLE IF NOT EXISTS announcements (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  posted_by INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===== SETTINGS TABLE =====
CREATE TABLE IF NOT EXISTS settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  site_name VARCHAR(100) DEFAULT 'The Vine Family',
  site_description TEXT,
  logo VARCHAR(255) DEFAULT 'logo.png',
  favicon VARCHAR(255),
  primary_color VARCHAR(20) DEFAULT '#059669',
  secondary_color VARCHAR(20) DEFAULT '#D4AF37',
  footer_text TEXT,
  about_text TEXT,
  contact_email VARCHAR(100),
  contact_phone VARCHAR(20),
  social_whatsapp VARCHAR(100),
  social_instagram VARCHAR(100),
  social_twitter VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ===== INSERT DEFAULT ADMIN =====
INSERT INTO users (name, email, password, role, phone, bio) VALUES
('Silvester Ochieng Opondo', 'silvesteropondo6@gmail.com', '$2a$10$placeholder_hash_will_be_updated', 'admin', '0116773009', 'System Administrator & Developer');

-- ===== INSERT DEFAULT SETTINGS =====
INSERT INTO settings (id, site_name, site_description, contact_email, contact_phone) VALUES
(1, 'The Vine Family 🌿', 'A Christ-centered fellowship within the Christian Union of The Cooperative University of Kenya. Rooted in Christ, Growing Together, Bearing Fruit.', 'silvesteropondo6@gmail.com', '0116773009');
