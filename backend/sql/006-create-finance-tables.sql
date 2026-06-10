-- FitQuest Gym Management System
-- Migration: Create finance tables (income_records, expense_records)
-- Date: 2026-05-11

-- Create income_records table
CREATE TABLE IF NOT EXISTS income_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    member_id INT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NULL,
    description VARCHAR(255) NULL,
    category VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create expense_records table
CREATE TABLE IF NOT EXISTS expense_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NULL,
    description VARCHAR(255) NULL,
    category VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create index for better query performance (commented out for MySQL compatibility)
-- CREATE INDEX idx_income_records_created_at ON income_records(created_at);
-- CREATE INDEX idx_income_records_member_id ON income_records(member_id);
-- CREATE INDEX idx_income_records_category ON income_records(category);
-- CREATE INDEX idx_expense_records_created_at ON expense_records(created_at);
-- CREATE INDEX idx_expense_records_category ON expense_records(category);

-- Insert sample data for income_records
INSERT INTO income_records (member_id, amount, payment_method, description, category, created_at) VALUES
(1, 1999.00, 'Alipay', '会员卡续费 - 年卡', '会员卡费', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(2, 299.00, 'WeChat Pay', '私教课费用 - 10节课', '私教课费', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(3, 499.00, 'Cash', '会员卡办理 - 季卡', '会员卡费', DATE_SUB(NOW(), INTERVAL 3 DAY));

-- Insert sample data for expense_records
INSERT INTO expense_records (amount, payment_method, description, category, created_at) VALUES
(5000.00, 'Bank Transfer', '教练工资 - 月度', '人员工资', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(1200.00, 'Alipay', '水电费 - 月度', '水电费', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(800.00, 'WeChat Pay', '器材维修费用', '维修费', DATE_SUB(NOW(), INTERVAL 2 DAY));
