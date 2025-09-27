-- LocalNote 数据库表结构定义
-- 此文件用于创建MySQL数据库表结构，为二期开发做准备

-- 创建数据库
CREATE DATABASE IF NOT EXISTS localnote;
USE localnote;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    avatar_url VARCHAR(255)
);

-- 收藏夹表
CREATE TABLE IF NOT EXISTS collections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    user_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_collection_name (user_id, name)
);

-- 标签表
CREATE TABLE IF NOT EXISTS tags (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    user_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_tag_name (user_id, name)
);

-- 笔记表 (核心表)
CREATE TABLE IF NOT EXISTS bookmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    type ENUM('note', 'webpage', 'image') NOT NULL,
    url VARCHAR(2048),
    content LONGTEXT,
    image_path VARCHAR(2048),
    user_id INT NOT NULL,
    collection_id INT,
    is_starred BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT,
    cover_image VARCHAR(2048),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE SET NULL,
    INDEX idx_type (type),
    INDEX idx_collection (collection_id),
    INDEX idx_starred (is_starred),
    INDEX idx_created_at (created_at)
);

-- 笔记标签关联表 (多对多关系)
CREATE TABLE IF NOT EXISTS bookmark_tags (
    bookmark_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (bookmark_id, tag_id),
    FOREIGN KEY (bookmark_id) REFERENCES bookmarks(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
    INDEX idx_bookmark_id (bookmark_id),
    INDEX idx_tag_id (tag_id)
);

-- 同步日志表
CREATE TABLE IF NOT EXISTS sync_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    device_id VARCHAR(100),
    sync_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('success', 'failed', 'partial') NOT NULL,
    details TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_sync_time (user_id, sync_time)
);

-- 插入初始测试数据
-- 用户
INSERT INTO users (username, password_hash, email) 
VALUES ('demo', 'demo_password_hash', 'demo@example.com') 
ON DUPLICATE KEY UPDATE username=username;

-- 收藏夹
INSERT INTO collections (name, user_id) 
VALUES ('设计开发的收藏夹', 1), ('122收藏夹', 1) 
ON DUPLICATE KEY UPDATE name=name;

-- 笔记数据
-- 注意：实际插入时需要将JSON数据转换为数据库记录
-- 此处仅作为示例
INSERT INTO bookmarks (title, type, url, user_id, collection_id, created_at, updated_at)
VALUES ('Webpage: www.baidu.com', 'webpage', 'https://www.baidu.com', 1, 1, '2023-01-01 00:00:00', '2023-01-01 00:00:00')
ON DUPLICATE KEY UPDATE title=title;

-- 创建视图：获取每个标签的使用次数
CREATE VIEW IF NOT EXISTS tag_usage_count AS
SELECT 
    t.id, 
    t.name, 
    t.user_id, 
    COUNT(bt.bookmark_id) AS usage_count
FROM 
    tags t
LEFT JOIN 
    bookmark_tags bt ON t.id = bt.tag_id
GROUP BY 
    t.id, t.name, t.user_id;

-- 创建视图：获取每个收藏夹的笔记数量
CREATE VIEW IF NOT EXISTS collection_bookmark_count AS
SELECT 
    c.id, 
    c.name, 
    c.user_id, 
    COUNT(b.id) AS bookmark_count
FROM 
    collections c
LEFT JOIN 
    bookmarks b ON c.id = b.collection_id
GROUP BY 
    c.id, c.name, c.user_id;

-- 创建存储过程：更新收藏夹计数
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS update_collection_counts()
BEGIN
    UPDATE collections c
    JOIN (
        SELECT collection_id, COUNT(*) as cnt
        FROM bookmarks
        GROUP BY collection_id
    ) b ON c.id = b.collection_id
    SET c.count = b.cnt;
END //
DELIMITER ;

-- 创建触发器：在笔记添加/删除后更新收藏夹计数
DELIMITER //
CREATE TRIGGER IF NOT EXISTS after_bookmark_insert
AFTER INSERT ON bookmarks
FOR EACH ROW
BEGIN
    IF NEW.collection_id IS NOT NULL THEN
        UPDATE collections
        SET count = count + 1
        WHERE id = NEW.collection_id;
    END IF;
END //
DELIMITER ;

DELIMITER //
CREATE TRIGGER IF NOT EXISTS after_bookmark_delete
AFTER DELETE ON bookmarks
FOR EACH ROW
BEGIN
    IF OLD.collection_id IS NOT NULL THEN
        UPDATE collections
        SET count = count - 1
        WHERE id = OLD.collection_id;
    END IF;
END //
DELIMITER ;

-- 创建用户权限
-- 注意：实际部署时应使用强密码并限制访问权限
-- GRANT ALL PRIVILEGES ON localnote.* TO 'localnote_user'@'localhost' IDENTIFIED BY 'secure_password';
-- FLUSH PRIVILEGES;