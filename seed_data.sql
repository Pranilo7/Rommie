-- Seed Data for RoomMe
-- Run this after creating the schema

USE roomme;

-- Insert 4 users
-- Password for all test users: "password"
-- Note: If login fails, the password hash may need regeneration. Use: php -r "echo password_hash('password', PASSWORD_DEFAULT);"
-- Use INSERT IGNORE to avoid duplicate-key errors if re-importing
INSERT IGNORE INTO users (name, email, phone, password, role) VALUES
('Suresh P.', 'suresh.pokharel@gmail.com', '9845123456', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student'),
('Rina M.', 'rina.mallick@gmail.com', '9801122334', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student'),
('Amit K.', 'amit.khatri@gmail.com', '9812345678', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student'),
('Sita G.', 'sita.gurung@gmail.com', '9820098765', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student'),
('Kiran B.', 'kiran.bhattarai@gmail.com', '9847766554', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'professional'),
('Maya S.', 'maya.shrestha@gmail.com', '9809988776', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student'),
('Pratik T.', 'pratik.thapa@gmail.com', '9844005566', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'professional'),
('Anita R.', 'anita.rai@gmail.com', '9802233445', '$2y$10$XJQju9gEbOGewpfckaEqjuaypVTNVA8cUDKtFSTuqW3Gh58UXi5eO', 'student');

-- Insert profiles for each user across varied locations (use INSERT IGNORE too)
INSERT IGNORE INTO profiles (user_id, location, budget, bio, pet_friendly, smoke_free, very_clean, tags) VALUES
(1, 'Chabahil', 5000, 'BSc. CSIT student. I enjoy coding and tea at small cafes. Quiet during weekdays.', 0, 0, 1, '["Coding","Tea","Study"]'),
(2, 'Baneshwor', 4500, 'Marketing intern who loves weekend hikes and movie nights. Friendly and tidy.', 0, 1, 1, '["Movies","Hikes","Marketing"]'),
(3, 'Thamel', 6000, 'Music student. I practice guitar but keep noise limited after 9pm. Love street food.', 0, 0, 0, '["Music","Food","Travel"]'),
(4, 'Koteshwor', 4000, 'Graduate student into reading and yoga. Prefer calm homes and punctual roommates.', 0, 1, 1, '["Reading","Yoga","Quiet"]'),
(5, 'Dhumbarahi', 7000, 'Software engineer, remote work. Looking for a roommate who respects shared spaces.', 0, 0, 1, '["Tech","Coffee","Cooking"]'),
(6, 'Maharajgunj', 3500, 'College student who loves photography and exploring local cafes. Non-smoker.', 0, 1, 0, '["Photography","Cafes","Study"]'),
(7, 'Kalimati', 5500, 'Young professional, fitness enthusiast, and part-time cook. I keep things clean.', 1, 1, 1, '["Gym","Cooking","Work"]'),
(8, 'Naxal', 4800, 'Third-year student who enjoys board games and weekend hikes. Friendly and social.', 0, 0, 1, '["Board Games","Hikes","Social"]');

