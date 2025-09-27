# LocalNote 数据迁移指南

## 数据存储架构

### 一期（当前）：JSON数据存储

- **数据文件**：`db.json` - 包含所有应用数据
- **数据服务**：`JsonDataService.ts` - 提供数据操作接口实现
- **服务接口**：`DataService.ts` - 定义数据操作抽象接口，为二期迁移做准备

### 二期（规划）：MySQL数据库

- **数据库结构**：`database_schema.sql` - 包含MySQL数据库表结构定义
- **迁移脚本**：`scripts/data_migration.ts` - 用于将JSON数据导入MySQL数据库

## 数据结构说明

### JSON数据结构（`db.json`）

该文件包含四个主要数据集合：

1. **bookmarks** - 笔记数据集合
   ```json
   "bookmarks": [
     {
       "id": 1,
       "title": "示例笔记标题",
       "type": "text",
       "url": "",
       "content": "笔记内容",
       "imagePath": "",
       "timestamp": "2023-10-01T12:00:00Z",
       "category": "笔记分类",
       "tags": ["标签1", "标签2"],
       "isStarred": false,
       "description": "笔记描述",
       "coverImage": ""
     }
   ]
   ```

2. **collections** - 收藏夹数据
   ```json
   "collections": [
     {
       "id": 1,
       "name": "LocalNote",
       "count": 10
     }
   ]
   ```

3. **tags** - 标签数据
   ```json
   "tags": [
     {
       "id": 1,
       "name": "重要",
       "count": 5,
       "lastUsed": "2023-10-01T12:00:00Z"
     }
   ]
   ```

4. **users** - 用户数据（预留）
   ```json
   "users": [
     {
       "id": 1,
       "username": "demo",
       "email": "demo@example.com",
       "createdAt": "2023-09-01T12:00:00Z",
       "isActive": true
     }
   ]
   ```

## 数据导出功能

应用提供了内置的数据导出功能：

1. 点击应用中的"导出内容"按钮
2. 系统会将当前所有数据（笔记、收藏夹、标签）导出为JSON格式
3. 自动下载JSON文件到本地

此功能可以用于数据备份或为二期迁移MySQL数据库做准备。

## MySQL数据库迁移指南

### 前提条件

1. 安装MySQL数据库服务器
2. 安装Node.js环境
3. 安装必要的npm包：
   ```bash
   npm install mysql2 typescript @types/node --save-dev
   ```

### 迁移步骤

1. **准备MySQL数据库**：
   - 登录MySQL服务器
   - 创建`localnote`数据库：
     ```sql
     CREATE DATABASE localnote;
     USE localnote;
     ```
   - 导入数据库表结构：
     ```bash
     mysql -u root -p localnote < src/data/database_schema.sql
     ```

2. **配置迁移脚本**：
   - 打开`src/scripts/data_migration.ts`文件
   - 修改数据库连接配置：
     ```typescript
     const dbConfig = {
       host: 'localhost',
       user: 'root',
       password: 'your_password', // 替换为实际的MySQL密码
       database: 'localnote'
     };
     ```

3. **运行迁移脚本**：
   ```bash
   npx ts-node src/scripts/data_migration.ts
   ```

4. **验证数据**：
   - 登录MySQL检查数据是否成功导入
   - 运行查询验证：
     ```sql
     SELECT COUNT(*) FROM bookmarks;
     SELECT COUNT(*) FROM collections;
     SELECT COUNT(*) FROM tags;
     ```

## 数据服务接口说明

### 接口抽象（`DataService.ts`）

该接口定义了应用所需的所有数据操作方法，为一期和二期的数据存储方式提供了统一的访问入口。主要方法包括：

- 笔记管理（增删改查、导出）
- 收藏夹管理
- 标签管理
- 用户管理（预留）

### JSON实现（`JsonDataService.ts`）

一期使用的具体实现，基于内存和JSON文件存储。主要功能：

- 初始化和加载数据
- 提供所有数据操作方法的具体实现
- 支持数据导出功能
- 模拟异步操作延迟

### 二期计划

二期将实现基于MySQL的`DataService`接口，替换当前的`JsonDataService`，实现数据持久化存储。接口设计确保了这种替换不会影响现有业务逻辑。

## 开发注意事项

1. **数据一致性**：
   - 确保对`db.json`的修改与应用内存状态保持同步
   - 定期备份重要数据

2. **二期迁移准备**：
   - 所有新功能开发应遵循`DataService`接口规范
   - 避免直接操作数据结构，通过服务层访问数据
   - 新的数据字段应同时在JSON结构和数据库表结构中定义

3. **性能优化**：
   - 避免频繁读写JSON文件
   - 考虑实现批量操作功能
   - 二期数据库设计已考虑索引优化

## 常见问题

### Q: 导出的JSON文件在哪里？
A: 导出的JSON文件会自动下载到您的浏览器默认下载位置。

### Q: 迁移脚本报错怎么办？
A: 检查MySQL连接配置是否正确，确保数据库和表结构已正确创建。

### Q: 如何添加新的数据字段？
A: 1. 在`BookmarkItem`接口中添加字段
   2. 在`db.json`中更新示例数据
   3. 在`database_schema.sql`中更新对应表结构
   4. 在`DataService.ts`中更新相关方法定义