# Python后端API接口定义

## 项目概述

本文档定义了LocalNote应用的Python后端API接口规范，确保前端应用能够与后端服务正确通信。这些接口设计基于前端的`DataService.ts`接口和MySQL数据库表结构。

## 技术栈建议

- **Web框架**：FastAPI（推荐，高性能、自动生成文档）或Flask
- **数据库ORM**：SQLAlchemy
- **数据库**：MySQL 5.7+ 或 MariaDB 10.2+
- **认证**：JWT (JSON Web Tokens)

## 接口基础结构

### API基础路径

所有API端点都将以`/api/v1/`开头。

### 响应格式

所有API响应将遵循以下格式：

```json
{
  "success": true,       // 操作是否成功
  "data": { ... },       // 响应数据（如果有）
  "message": "...",      // 操作消息或错误信息
  "error_code": null     // 错误代码（如果有）
}
```

### 认证机制

所有需要用户登录的接口都需要在请求头中包含JWT令牌：

```
Authorization: Bearer {JWT_TOKEN}
```

## API端点详细定义

### 1. 用户相关接口

#### 1.1 用户注册

```
POST /api/v1/auth/register
```

**请求体**:
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "string",
    "email": "string",
    "created_at": "2023-01-01T00:00:00Z",
    "is_active": true
  }
}
```

#### 1.2 用户登录

```
POST /api/v1/auth/login
```

**请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": 1,
      "username": "string",
      "email": "string"
    }
  }
}
```

#### 1.3 获取当前用户信息

```
GET /api/v1/users/me
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "string",
    "email": "string",
    "created_at": "2023-01-01T00:00:00Z",
    "last_login": "2023-01-02T00:00:00Z",
    "is_active": true,
    "avatar_url": "string"
  }
}
```

### 2. 笔记相关接口

#### 2.1 获取所有笔记

```
GET /api/v1/bookmarks
```

**查询参数**:
- `collection_id`: 可选，收藏夹ID
- `tag_id`: 可选，标签ID
- `search`: 可选，搜索关键词
- `starred`: 可选，是否只获取已加星标的笔记
- `limit`: 可选，限制返回数量
- `offset`: 可选，偏移量（分页）

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "string",
      "type": "note",
      "url": "string",
      "content": "string",
      "image_path": "string",
      "collection_id": 1,
      "is_starred": false,
      "description": "string",
      "cover_image": "string",
      "created_at": "2023-01-01T00:00:00Z",
      "updated_at": "2023-01-01T00:00:00Z",
      "tags": [
        {"id": 1, "name": "string"}
      ]
    }
  ]
}
```

#### 2.2 获取单条笔记

```
GET /api/v1/bookmarks/{id}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "string",
    "type": "note",
    "url": "string",
    "content": "string",
    "image_path": "string",
    "collection_id": 1,
    "is_starred": false,
    "description": "string",
    "cover_image": "string",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "tags": [
      {"id": 1, "name": "string"}
    ]
  }
}
```

#### 2.3 创建笔记

```
POST /api/v1/bookmarks
```

**请求体**:
```json
{
  "title": "string",
  "type": "note",
  "url": "string",
  "content": "string",
  "image_path": "string",
  "collection_id": 1,
  "is_starred": false,
  "description": "string",
  "cover_image": "string",
  "tags": [1, 2, 3]  // 标签ID数组
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "string",
    "type": "note",
    "url": "string",
    "content": "string",
    "image_path": "string",
    "collection_id": 1,
    "is_starred": false,
    "description": "string",
    "cover_image": "string",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "tags": [
      {"id": 1, "name": "string"}
    ]
  }
}
```

#### 2.4 更新笔记

```
PUT /api/v1/bookmarks/{id}
```

**请求体**:
```json
{
  "title": "string",
  "type": "note",
  "url": "string",
  "content": "string",
  "image_path": "string",
  "collection_id": 1,
  "is_starred": false,
  "description": "string",
  "cover_image": "string",
  "tags": [1, 2, 3]  // 标签ID数组
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "string",
    "type": "note",
    "url": "string",
    "content": "string",
    "image_path": "string",
    "collection_id": 1,
    "is_starred": false,
    "description": "string",
    "cover_image": "string",
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z",
    "tags": [
      {"id": 1, "name": "string"}
    ]
  }
}
```

#### 2.5 删除笔记

```
DELETE /api/v1/bookmarks/{id}
```

**响应**:
```json
{
  "success": true,
  "message": "笔记已成功删除"
}
```

#### 2.6 切换笔记星标状态

```
PATCH /api/v1/bookmarks/{id}/star
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "is_starred": true
  }
}
```

### 3. 收藏夹相关接口

#### 3.1 获取所有收藏夹

```
GET /api/v1/collections
```

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "string",
      "count": 10,
      "created_at": "2023-01-01T00:00:00Z",
      "updated_at": "2023-01-01T00:00:00Z"
    }
  ]
}
```

#### 3.2 创建收藏夹

```
POST /api/v1/collections
```

**请求体**:
```json
{
  "name": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "string",
    "count": 0,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
}
```

#### 3.3 更新收藏夹

```
PUT /api/v1/collections/{id}
```

**请求体**:
```json
{
  "name": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "string",
    "count": 10,
    "created_at": "2023-01-01T00:00:00Z",
    "updated_at": "2023-01-01T00:00:00Z"
  }
}
```

#### 3.4 删除收藏夹

```
DELETE /api/v1/collections/{id}
```

**响应**:
```json
{
  "success": true,
  "message": "收藏夹已成功删除"
}
```

### 4. 标签相关接口

#### 4.1 获取所有标签

```
GET /api/v1/tags
```

**查询参数**:
- `usage_count`: 可选，是否包含使用次数
- `recent`: 可选，是否只获取最近使用的标签
- `limit`: 可选，限制返回数量

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "string",
      "usage_count": 5,
      "last_used": "2023-01-01T00:00:00Z",
      "created_at": "2023-01-01T00:00:00Z"
    }
  ]
}
```

#### 4.2 创建标签

```
POST /api/v1/tags
```

**请求体**:
```json
{
  "name": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "string",
    "created_at": "2023-01-01T00:00:00Z"
  }
}
```

#### 4.3 删除标签

```
DELETE /api/v1/tags/{id}
```

**响应**:
```json
{
  "success": true,
  "message": "标签已成功删除"
}
```

#### 4.4 为笔记添加标签

```
POST /api/v1/bookmarks/{bookmark_id}/tags/{tag_id}
```

**响应**:
```json
{
  "success": true,
  "message": "标签已成功添加到笔记"
}
```

#### 4.5 从笔记中移除标签

```
DELETE /api/v1/bookmarks/{bookmark_id}/tags/{tag_id}
```

**响应**:
```json
{
  "success": true,
  "message": "标签已成功从笔记中移除"
}
```

### 5. 数据导出和导入接口

#### 5.1 导出数据

```
GET /api/v1/data/export
```

**响应**:
- 返回JSON格式的数据文件（作为附件下载）

#### 5.2 导入数据

```
POST /api/v1/data/import
```

**请求**:
- 表单数据：包含JSON格式的数据文件

**响应**:
```json
{
  "success": true,
  "message": "数据导入成功",
  "data": {
    "imported_bookmarks": 10,
    "imported_collections": 2,
    "imported_tags": 5
  }
}
```

### 6. 同步相关接口

#### 6.1 获取同步历史

```
GET /api/v1/sync/history
```

**查询参数**:
- `limit`: 可选，限制返回数量

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "device_id": "string",
      "sync_time": "2023-01-01T00:00:00Z",
      "status": "success",
      "details": "string"
    }
  ]
}
```

#### 6.2 记录同步事件

```
POST /api/v1/sync/log
```

**请求体**:
```json
{
  "device_id": "string",
  "status": "success",
  "details": "string"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "device_id": "string",
    "sync_time": "2023-01-01T00:00:00Z",
    "status": "success",
    "details": "string"
  }
}
```

## 错误处理

所有API端点都应该处理以下常见错误情况：

1. **400 Bad Request** - 请求参数错误
2. **401 Unauthorized** - 未授权访问
3. **403 Forbidden** - 禁止访问
4. **404 Not Found** - 请求的资源不存在
5. **409 Conflict** - 资源冲突（如用户名已存在）
6. **500 Internal Server Error** - 服务器内部错误

错误响应格式：

```json
{
  "success": false,
  "message": "错误详情",
  "error_code": "ERROR_CODE"
}
```

## 数据模型映射

前端TypeScript接口与后端Python模型的映射关系如下：

| 前端接口 | 后端模型 | 数据库表 |
|---------|---------|---------|
| BookmarkItem | Bookmark | bookmarks |
| Collection | Collection | collections |
| Tag | Tag | tags |
| User | User | users |
| BookmarkTag | BookmarkTag | bookmark_tags |
| SyncLog | SyncLog | sync_logs |

## 实现注意事项

1. **安全性**：
   - 所有密码必须进行哈希处理（推荐使用bcrypt或Argon2）
   - 实现适当的输入验证和清理，防止SQL注入和XSS攻击
   - 设置适当的CORS策略
   - 实现请求速率限制

2. **性能优化**：
   - 为常用查询添加索引（已在数据库设计中考虑）
   - 实现分页加载大型数据集
   - 使用连接池管理数据库连接
   - 考虑使用缓存减少数据库查询

3. **扩展性**：
   - 设计模块化的API结构，便于未来扩展
   - 考虑使用异步处理长时间运行的任务
   - 为API版本化，以便平滑升级

4. **部署建议**：
   - 使用Docker容器化应用
   - 考虑使用Gunicorn或Uvicorn作为WSGI/ASGI服务器
   - 配置适当的日志记录和监控
   - 定期备份数据库