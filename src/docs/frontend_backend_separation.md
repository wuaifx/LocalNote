# LocalNote 前后端分离架构说明

本文档详细介绍 LocalNote 应用的前后端分离架构设计、实现方式和部署方法。

## 目录

1. [架构概述](#架构概述)
2. [前端架构](#前端架构)
3. [后端架构](#后端架构)
4. [数据服务抽象层](#数据服务抽象层)
5. [环境配置管理](#环境配置管理)
6. [部署指南](#部署指南)
7. [开发流程](#开发流程)
8. [常见问题与解决方案](#常见问题与解决方案)

## 架构概述

LocalNote 应用采用现代前后端分离架构，主要特点包括：

- **前端**：基于 React + TypeScript 的单页应用，部署在 Vercel 平台
- **后端**：基于 Node.js + Express + MySQL 的 RESTful API 服务，部署在云服务器上
- **数据传输**：使用 HTTP/HTTPS 协议进行前后端通信
- **数据抽象层**：通过接口定义统一数据操作，支持多种数据源实现

这种架构设计带来的优势：
- 前后端开发解耦，提高开发效率
- 独立部署和扩展，提高系统可用性
- 更好的性能优化和用户体验
- 支持多端开发（Web、移动端等）

## 前端架构

前端应用是一个基于 React + TypeScript 的单页应用，主要技术栈包括：

- React 19：用于构建用户界面
- TypeScript：提供类型安全
- Vite：现代化的构建工具
- Radix UI：UI 组件库
- CSS Modules：样式管理

前端应用的核心模块：

1. **UI 组件**：负责用户界面渲染
2. **状态管理**：使用 React Hooks 管理组件状态
3. **数据服务层**：通过 DataService 接口与后端通信
4. **工具函数**：提供辅助功能

前端项目结构：
```
src/
├── components/         # 可复用的UI组件
├── config/             # 配置文件
├── services/           # 数据服务层
├── utils/              # 工具函数
├── App.tsx             # 应用主组件
├── App.css             # 全局样式
└── main.tsx            # 应用入口
```

## 后端架构

后端服务是一个基于 Node.js + Express + MySQL 的 RESTful API 服务，主要技术栈包括：

- Node.js：JavaScript 运行时
- Express：Web 框架
- MySQL：关系型数据库
- Sequelize：ORM 框架（可选）
- JWT：用户认证

后端 API 主要包括以下模块：

1. **用户管理**：注册、登录、个人信息管理
2. **书签管理**：增删改查书签
3. **收藏夹管理**：创建、编辑、删除收藏夹
4. **标签管理**：添加、删除、查询标签
5. **文件上传**：支持图片等文件上传

后端 API 设计遵循 RESTful 原则，主要端点包括：

- `/api/users`：用户相关接口
- `/api/bookmarks`：书签相关接口
- `/api/collections`：收藏夹相关接口
- `/api/tags`：标签相关接口
- `/api/auth`：认证相关接口

## 数据服务抽象层

为了支持前后端分离架构并保持代码的可维护性，我们实现了数据服务抽象层，主要包括：

1. **DataService 接口**：定义统一的数据操作方法，包括书签、收藏夹、标签等的增删改查
2. **JsonDataService 实现**：使用本地 JSON 数据存储，适用于开发环境或离线使用
3. **ApiDataService 实现**：通过 HTTP 请求与后端 API 通信，适用于生产环境
4. **DataServiceFactory**：工厂类，根据环境配置提供合适的数据服务实现

这种设计的优势：
- 统一的数据操作接口，降低代码耦合度
- 支持多环境配置，方便开发和测试
- 便于将来切换数据存储方式

### DataService 接口主要方法

```typescript
// 书签操作
getBookmarks(userId: number): Promise<BookmarkItem[]>
createBookmark(bookmark: Omit<BookmarkItem, 'id'>, userId: number): Promise<BookmarkItem>
updateBookmark(id: string | number, bookmark: Partial<BookmarkItem>, userId: number): Promise<BookmarkItem>
deleteBookmark(id: string | number, userId: number): Promise<boolean>

// 收藏夹操作
getCollections(userId: number): Promise<Collection[]>
createCollection(collection: Omit<Collection, 'id'>, userId: number): Promise<Collection>

// 标签操作
getTags(userId: number): Promise<Tag[]>
addTagToBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean>

// 数据导入导出
exportData(userId: number): Promise<string>
importData(userId: number, data: string): Promise<boolean>
```

## 环境配置管理

为了支持不同环境的部署，我们实现了环境配置管理模块：

1. **环境类型**：开发环境（development）、测试环境（staging）、生产环境（production）
2. **配置文件**：`src/config/environment.ts` 包含不同环境的配置参数
3. **环境变量**：在部署时通过环境变量覆盖默认配置

主要配置项包括：
- API 基础 URL
- 调试模式开关
- 代理配置
- 应用名称和版本

## 部署指南

### 前端部署（Vercel）

1. **准备工作**
   - 注册 Vercel 账号
   - 将前端代码推送到 Git 仓库

2. **部署步骤**
   - 在 Vercel 控制台导入 Git 仓库
   - 配置项目设置（框架选择 React，构建命令等）
   - 设置环境变量（如 VITE_API_BASE_URL）
   - 点击部署按钮开始部署

3. **自定义域名（可选）**
   - 在 Vercel 项目设置中添加自定义域名
   - 在域名注册商处配置 DNS 记录

### 后端部署（云服务器）

1. **准备工作**
   - 准备一台云服务器（推荐使用 Linux 系统）
   - 安装 Node.js、npm 和 MySQL
   - 配置服务器安全组，开放必要的端口

2. **部署步骤**
   - 克隆后端代码到服务器
   - 安装依赖：`npm install`
   - 配置环境变量（数据库连接信息、端口等）
   - 使用 PM2 启动后端服务：`pm2 start dist/index.js --name localnote-backend`
   - 配置 Nginx 反向代理
   - 配置 SSL 证书，启用 HTTPS

## 开发流程

### 本地开发

1. **前端开发**
   - 安装依赖：`npm install`
   - 启动开发服务器：`npm run dev`
   - 默认使用 JsonDataService 进行数据操作

2. **后端开发**
   - 安装依赖：`npm install`
   - 启动开发服务器：`npm run dev`
   - 确保 MySQL 数据库已正确配置

3. **模拟前后端通信**
   - 在前端设置 `VITE_API_BASE_URL` 环境变量指向后端开发服务器
   - 使用 DataServiceFactory 切换到 ApiDataService

### 测试

1. **单元测试**：测试各个组件和函数的功能
2. **集成测试**：测试前后端接口的交互
3. **端到端测试**：测试完整的用户流程

## 常见问题与解决方案

1. **CORS 跨域问题**
   - 解决方案：在后端配置 CORS，允许前端域名访问
   - 示例：`app.use(cors({ origin: 'https://your-frontend-domain.com' }))`

2. **API 连接失败**
   - 检查后端服务是否正常运行：`pm2 status`
   - 验证 Nginx 配置是否正确
   - 确认 CORS 设置是否正确

3. **数据库连接错误**
   - 检查 MySQL 服务是否正在运行
   - 验证数据库连接配置是否正确
   - 确认数据库用户权限是否足够

4. **文件上传问题**
   - 配置文件上传大小限制
   - 确保上传目录存在且有写入权限
   - 实现文件上传进度显示和错误处理

## 总结

LocalNote 应用的前后端分离架构设计提供了良好的可扩展性、可维护性和用户体验。通过抽象数据服务层，我们实现了前后端的解耦，使得前端可以独立开发和部署，同时也为将来的功能扩展和技术升级提供了便利。