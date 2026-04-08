-- ─────────────────────────────────────────────────────────────────
-- Personal Budget Tracker — MySQL Schema
-- Run this file in MySQL Workbench to set up your database.
-- ─────────────────────────────────────────────────────────────────

-- 1. Create and select the database
CREATE DATABASE IF NOT EXISTS expensetracker;
USE expensetracker;

-- 2. Create the entries table
CREATE TABLE IF NOT EXISTS entries (
    id          INT           AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(200)  NOT NULL,
    amount      DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    type        ENUM('income','expense') NOT NULL,
    category    ENUM('salary','groceries','utilities','entertainment','other') NOT NULL,
    date        DATE          NOT NULL,
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Insert sample data (10 entries across 3 months)
INSERT INTO entries (description, amount, type, category, date) VALUES
('Monthly Salary',       5000.00,  'income',  'salary',        '2026-01-01'),
('Weekly Grocery Run',    120.50,  'expense', 'groceries',     '2026-01-05'),
('Electricity Bill',       95.00,  'expense', 'utilities',     '2026-01-10'),
('Netflix Subscription',   22.99,  'expense', 'entertainment', '2026-01-15'),
('Monthly Salary',       5000.00,  'income',  'salary',        '2026-02-01'),
('Grocery Shopping',      145.75,  'expense', 'groceries',     '2026-02-08'),
('Internet Bill',          59.99,  'expense', 'utilities',     '2026-02-12'),
('Concert Tickets',       180.00,  'expense', 'entertainment', '2026-02-20'),
('Freelance Payment',     800.00,  'income',  'other',         '2026-03-05'),
('Supermarket',           200.00,  'expense', 'groceries',     '2026-03-10');
