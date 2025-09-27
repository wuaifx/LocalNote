// data_migration.ts - 数据迁移脚本
// 此脚本用于将JSON数据导入到MySQL数据库，为二期开发做准备

// 注意：此脚本需要在Node.js环境下运行，并安装mysql2和fs模块

import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'your_password', // 替换为实际的MySQL密码
  database: 'localnote'
};

// JSON数据文件路径
const jsonFilePath = path.join(__dirname, '../data/db.json');

// 迁移数据的主函数
async function migrateData() {
  let connection;
  
  try {
    // 读取JSON数据文件
    const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));
    
    // 连接到MySQL数据库
    connection = await mysql.createConnection(dbConfig);
    console.log('已成功连接到MySQL数据库');
    
    // 开始事务
    await connection.beginTransaction();
    
    try {
      // 1. 迁移用户数据
      await migrateUsers(connection, jsonData.users || []);
      
      // 2. 迁移收藏夹数据
      await migrateCollections(connection, jsonData.collections || []);
      
      // 3. 迁移标签数据
      await migrateTags(connection, jsonData.tags || []);
      
      // 4. 迁移笔记数据
      await migrateBookmarks(connection, jsonData.bookmarks || []);
      
      // 5. 迁移笔记标签关联数据
      // 注意：当前JSON数据中没有直接的标签关联数据，需要从bookmarks中的tags字段派生
      await migrateBookmarkTags(connection, jsonData.bookmarks || []);
      
      // 提交事务
      await connection.commit();
      console.log('数据迁移成功！');
      
    } catch (error) {
      // 回滚事务
      await connection.rollback();
      console.error('数据迁移过程中出错，已回滚事务：', error);
      throw error;
    }
    
  } catch (error) {
    console.error('数据迁移失败：', error);
  } finally {
    // 关闭数据库连接
    if (connection) {
      await connection.end();
      console.log('已关闭数据库连接');
    }
  }
}

// 迁移用户数据
async function migrateUsers(connection: any, users: any[]) {
  if (!users || users.length === 0) {
    console.log('没有用户数据需要迁移');
    return;
  }
  
  console.log(`开始迁移 ${users.length} 条用户数据`);
  
  const insertQuery = `
    INSERT INTO users (id, username, email, created_at, is_active)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    username = VALUES(username),
    email = VALUES(email),
    created_at = VALUES(created_at),
    is_active = VALUES(is_active)
  `;
  
  for (const user of users) {
    try {
      await connection.execute(insertQuery, [
        user.id || 1, // 默认用户ID为1
        user.username || 'demo',
        user.email || 'demo@example.com',
        user.createdAt ? new Date(user.createdAt) : new Date(),
        user.isActive !== undefined ? user.isActive : true
      ]);
    } catch (error) {
      console.error(`迁移用户 ${user.username || user.id} 失败：`, error);
      throw error;
    }
  }
  
  console.log('用户数据迁移完成');
}

// 迁移收藏夹数据
async function migrateCollections(connection: any, collections: any[]) {
  if (!collections || collections.length === 0) {
    console.log('没有收藏夹数据需要迁移');
    return;
  }
  
  console.log(`开始迁移 ${collections.length} 条收藏夹数据`);
  
  // 先查询用户ID，假设使用默认用户ID 1
  const userId = 1;
  
  const insertQuery = `
    INSERT INTO collections (id, name, count, user_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    count = VALUES(count),
    user_id = VALUES(user_id),
    created_at = VALUES(created_at),
    updated_at = VALUES(updated_at)
  `;
  
  let collectionId = 1;
  for (const collection of collections) {
    try {
      await connection.execute(insertQuery, [
        collection.id || collectionId++,
        collection.name,
        collection.count || 0,
        userId,
        collection.createdAt ? new Date(collection.createdAt) : new Date(),
        collection.updatedAt ? new Date(collection.updatedAt) : new Date()
      ]);
    } catch (error) {
      console.error(`迁移收藏夹 ${collection.name} 失败：`, error);
      throw error;
    }
  }
  
  console.log('收藏夹数据迁移完成');
}

// 迁移标签数据
async function migrateTags(connection: any, tags: any[]) {
  if (!tags || tags.length === 0) {
    console.log('没有标签数据需要迁移');
    return;
  }
  
  console.log(`开始迁移 ${tags.length} 条标签数据`);
  
  // 先查询用户ID，假设使用默认用户ID 1
  const userId = 1;
  
  const insertQuery = `
    INSERT INTO tags (id, name, user_id, created_at, last_used)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    user_id = VALUES(user_id),
    created_at = VALUES(created_at),
    last_used = VALUES(last_used)
  `;
  
  let tagId = 1;
  for (const tag of tags) {
    try {
      await connection.execute(insertQuery, [
        tag.id || tagId++,
        tag.name,
        userId,
        tag.createdAt ? new Date(tag.createdAt) : new Date(),
        tag.lastUsed ? new Date(tag.lastUsed) : new Date()
      ]);
    } catch (error) {
      console.error(`迁移标签 ${tag.name} 失败：`, error);
      throw error;
    }
  }
  
  console.log('标签数据迁移完成');
}

// 迁移笔记数据
async function migrateBookmarks(connection: any, bookmarks: any[]) {
  if (!bookmarks || bookmarks.length === 0) {
    console.log('没有笔记数据需要迁移');
    return;
  }
  
  console.log(`开始迁移 ${bookmarks.length} 条笔记数据`);
  
  // 先获取收藏夹的ID映射
  const collectionMap = await getCollectionMap(connection);
  
  // 假设使用默认用户ID 1
  const userId = 1;
  
  const insertQuery = `
    INSERT INTO bookmarks (
      id, title, type, url, content, image_path, 
      user_id, collection_id, is_starred, description, 
      cover_image, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
    title = VALUES(title),
    type = VALUES(type),
    url = VALUES(url),
    content = VALUES(content),
    image_path = VALUES(image_path),
    user_id = VALUES(user_id),
    collection_id = VALUES(collection_id),
    is_starred = VALUES(is_starred),
    description = VALUES(description),
    cover_image = VALUES(cover_image),
    updated_at = VALUES(updated_at)
  `;
  
  for (const bookmark of bookmarks) {
    try {
      // 查找收藏夹ID
      let collectionId = null;
      if (bookmark.category && collectionMap[bookmark.category]) {
        collectionId = collectionMap[bookmark.category];
      }
      
      // 处理时间戳
      const timestamp = bookmark.timestamp ? new Date(bookmark.timestamp) : new Date();
      
      await connection.execute(insertQuery, [
        bookmark.id,
        bookmark.title,
        bookmark.type,
        bookmark.url,
        bookmark.content,
        bookmark.imagePath,
        userId,
        collectionId,
        bookmark.isStarred || false,
        bookmark.description || '',
        bookmark.coverImage || '',
        timestamp,
        timestamp
      ]);
    } catch (error) {
      console.error(`迁移笔记 ${bookmark.title} 失败：`, error);
      throw error;
    }
  }
  
  console.log('笔记数据迁移完成');
}

// 迁移笔记标签关联数据
async function migrateBookmarkTags(connection: any, bookmarks: any[]) {
  if (!bookmarks || bookmarks.length === 0) {
    console.log('没有笔记标签关联数据需要迁移');
    return;
  }
  
  console.log('开始迁移笔记标签关联数据');
  
  // 先获取标签的ID映射
  const tagMap = await getTagMap(connection);
  
  // 为每个标签创建记录
  for (const bookmark of bookmarks) {
    if (bookmark.tags && bookmark.tags.length > 0) {
      for (const tagName of bookmark.tags) {
        try {
          // 如果标签不存在，先创建它
          let tagId = tagMap[tagName];
          if (!tagId) {
            // 创建新标签
            const [result] = await connection.execute(
              'INSERT INTO tags (name, user_id, created_at, last_used) VALUES (?, ?, ?, ?)',
              [tagName, 1, new Date(), new Date()]
            );
            tagId = result.insertId;
            tagMap[tagName] = tagId;
          }
          
          // 创建笔记标签关联
          await connection.execute(
            'INSERT IGNORE INTO bookmark_tags (bookmark_id, tag_id) VALUES (?, ?)',
            [bookmark.id, tagId]
          );
        } catch (error) {
          console.error(`迁移笔记 ${bookmark.title} 的标签 ${tagName} 失败：`, error);
          throw error;
        }
      }
    }
  }
  
  console.log('笔记标签关联数据迁移完成');
}

// 获取收藏夹ID映射
async function getCollectionMap(connection: any): Promise<{[key: string]: number}> {
  const [rows] = await connection.execute(
    'SELECT id, name FROM collections WHERE user_id = ?',
    [1]
  );
  
  const map: {[key: string]: number} = {};
  (rows as any[]).forEach((row) => {
    map[row.name] = row.id;
  });
  
  return map;
}

// 获取标签ID映射
async function getTagMap(connection: any): Promise<{[key: string]: number}> {
  const [rows] = await connection.execute(
    'SELECT id, name FROM tags WHERE user_id = ?',
    [1]
  );
  
  const map: {[key: string]: number} = {};
  (rows as any[]).forEach((row) => {
    map[row.name] = row.id;
  });
  
  return map;
}

// 执行数据迁移
migrateData().catch(error => {
  console.error('数据迁移过程中发生未捕获的错误：', error);
  process.exit(1);
});