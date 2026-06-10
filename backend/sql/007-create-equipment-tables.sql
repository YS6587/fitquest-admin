-- Equipment management tables
-- Created for T09: Equipment Management Module

-- Drop tables if they exist (for re-run safety)
DROP TABLE IF EXISTS equipment_maintenance;
DROP TABLE IF EXISTS equipment;

-- Create equipment table
CREATE TABLE equipment (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  serial_number VARCHAR(100),
  purchase_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  location VARCHAR(100),
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create equipment_maintenance table
CREATE TABLE equipment_maintenance (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  equipment_id INTEGER NOT NULL,
  maintenance_date DATE NOT NULL,
  description TEXT NOT NULL,
  cost DECIMAL(10, 2),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_equipment_type ON equipment(type);
CREATE INDEX idx_equipment_status ON equipment(status);
CREATE INDEX idx_equipment_serial_number ON equipment(serial_number);

CREATE INDEX idx_equipment_maintenance_equipment_id ON equipment_maintenance(equipment_id);
CREATE INDEX idx_equipment_maintenance_date ON equipment_maintenance(maintenance_date);

-- Insert sample equipment data (5 devices)
INSERT INTO equipment (name, type, serial_number, purchase_date, status, location, notes) VALUES
('跑步机 Pro-2000', 'cardio', 'TM-2024-001', '2024-01-15', 'active', 'A区-cardio区域', '商用跑步机，配有心率监测'),
('动感单车 X3', 'cardio', 'BC-2024-002', '2024-02-20', 'active', 'B区-动感单车房', '磁控阻力，支持APP连接'),
('杠铃套装 20-100kg', 'strength', 'BB-2024-003', '2024-01-10', 'active', 'C区-自由力量区', '奥林匹克标准杠铃，含多种重量片'),
('史密斯机 SM-500', 'strength', 'SM-2024-004', '2024-03-05', 'maintenance', 'C区-固定器械区', '多功能史密斯机，需定期润滑导轨'),
('瑜伽垫 Premium', 'accessory', 'YM-2024-005', '2024-02-01', 'active', 'D区-团课教室', 'TPE材质，厚度8mm，防滑底面');

-- Insert sample maintenance records (3 records)
INSERT INTO equipment_maintenance (equipment_id, maintenance_date, description, cost) VALUES
(1, '2024-06-15', '更换跑带和驱动电机皮带', 1200.00),
(2, '2024-07-20', '校准阻力系统和更换踏板轴承', 800.50),
(4, '2024-08-10', '润滑史密斯机导轨，检查安全锁扣', 350.00);
