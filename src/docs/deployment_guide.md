# LocalNote 前后端分离部署指南

本指南详细说明了如何将 LocalNote 应用部署到 Vercel（前端）和云服务器（后端），实现完整的前后端分离架构。

## 目录

1. [架构概述](#架构概述)
2. [前端部署（Vercel）](#前端部署vercel)
3. [后端部署（云服务器）](#后端部署云服务器)
4. [环境配置](#环境配置)
5. [部署验证](#部署验证)
6. [常见问题与解决方案](#常见问题与解决方案)
7. [监控与维护](#监控与维护)

## 架构概述

LocalNote 采用前后端分离架构：
- **前端**：基于 React + TypeScript 的单页应用，部署在 Vercel 平台
- **后端**：基于 Node.js + Express + MySQL 的 RESTful API 服务，部署在云服务器上
- **数据存储**：MySQL 数据库，存储用户数据、书签、收藏夹和标签等信息
- **通信方式**：前端通过 HTTP/HTTPS 请求与后端 API 通信

## 前端部署（Vercel）

### 前提条件

- 注册 Vercel 账号：[https://vercel.com/signup](https://vercel.com/signup)
- 安装 Git 并配置 GitHub/GitLab/Bitbucket 账号
- 确保前端代码已经推送到 Git 仓库

### 部署步骤

1. **访问 Vercel 控制台**
   - 登录 Vercel 账号后，进入 [Vercel Dashboard](https://vercel.com/dashboard)

2. **导入项目**
   - 点击 "New Project" 按钮
   - 选择 "Import Git Repository"
   - 连接你的 Git 账号并选择 LocalNote 前端代码仓库
   - 点击 "Import"

3. **配置项目设置**
   - **Project Name**：保持默认或自定义名称
   - **Framework Preset**：选择 "React"
   - **Root Directory**：如果前端代码在子目录中，设置相应路径
   - **Build and Output Settings**：
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`

4. **设置环境变量**
   - 点击 "Environment Variables" 部分的 "Add" 按钮
   - 添加以下环境变量：
     - `NODE_ENV`: `production`
     - `VITE_API_BASE_URL`: `https://your-backend-api-domain.com/api` (替换为实际的后端 API 地址)
     - `VITE_APP_NAME`: `LocalNote`
   - 点击 "Add" 保存每个环境变量

5. **部署项目**
   - 点击 "Deploy" 按钮开始部署过程
   - Vercel 将自动克隆代码、安装依赖、构建项目并部署
   - 部署完成后，会显示项目的 URL

6. **配置自定义域名（可选）**
   - 在项目设置中，点击 "Domains"
   - 输入你的自定义域名并点击 "Add"
   - 按照 Vercel 提供的 DNS 配置指南，在你的域名注册商处添加相应的 DNS 记录

## 后端部署（云服务器）

### 前提条件

- 一台云服务器（推荐使用 AWS、阿里云、腾讯云等）
- 服务器已安装 Node.js (v14+), npm, 和 MySQL (v5.7+)
- 已获取服务器的 SSH 访问权限
- 域名（可选，但推荐）

### 部署步骤

1. **准备服务器环境**
   - 通过 SSH 连接到你的云服务器
   - 更新系统包：`sudo apt update && sudo apt upgrade -y` (Ubuntu/Debian)
   - 安装必要的工具：`sudo apt install git nginx -y`

2. **安装和配置 MySQL**
   - 确保 MySQL 服务器正在运行：`sudo systemctl status mysql`
   - 登录 MySQL：`mysql -u root -p`
   - 创建数据库：`CREATE DATABASE localnote;`
   - 创建数据库用户并授权：
     ```sql
     CREATE USER 'localnote_user'@'localhost' IDENTIFIED BY 'your_password';
     GRANT ALL PRIVILEGES ON localnote.* TO 'localnote_user'@'localhost';
     FLUSH PRIVILEGES;
     ```
   - 退出 MySQL：`exit`
   - 导入数据库结构：
     ```bash
     mysql -u localnote_user -p localnote < /path/to/database_schema.sql
     ```

3. **部署后端 API 服务**
   - 在服务器上克隆后端代码仓库：
     ```bash
     git clone https://your-git-repo-url/localnote-backend.git
     cd localnote-backend
     ```
   - 安装依赖：`npm install`
   - 创建环境配置文件：`cp .env.example .env`
   - 编辑 `.env` 文件，设置以下环境变量：
     ```env
     NODE_ENV=production
     PORT=3001
     DB_HOST=localhost
     DB_USER=localnote_user
     DB_PASSWORD=your_password
     DB_NAME=localnote
     JWT_SECRET=your_jwt_secret_key
     CORS_ORIGIN=https://your-frontend-vercel-domain.com
     ```
   - 构建项目：`npm run build` (如果有构建步骤)

4. **设置进程管理器**
   - 安装 PM2 进程管理器：`npm install -g pm2`
   - 使用 PM2 启动后端服务：`pm2 start dist/index.js --name localnote-backend`
   - 设置开机自启：`pm2 startup`
   - 保存当前进程列表：`pm2 save`

5. **配置 Nginx 反向代理**
   - 创建 Nginx 配置文件：
     ```bash
     sudo nano /etc/nginx/sites-available/localnote-api
     ```
   - 添加以下配置（替换为你的域名）：
     ```nginx
     server {
         listen 80;
         server_name api.your-domain.com;

         location / {
             proxy_pass http://localhost:3001;
             proxy_http_version 1.1;
             proxy_set_header Upgrade $http_upgrade;
             proxy_set_header Connection 'upgrade';
             proxy_set_header Host $host;
             proxy_cache_bypass $http_upgrade;
         }
     }
     ```
   - 创建符号链接：
     ```bash
     sudo ln -s /etc/nginx/sites-available/localnote-api /etc/nginx/sites-enabled/
     ```
   - 测试 Nginx 配置：`sudo nginx -t`
   - 重启 Nginx：`sudo systemctl restart nginx`

6. **配置 SSL 证书（推荐）**
   - 使用 Certbot 获取免费的 SSL 证书：
     ```bash
     sudo apt install certbot python3-certbot-nginx -y
     sudo certbot --nginx -d api.your-domain.com
     ```
   - 按照提示完成配置，Certbot 会自动更新 Nginx 配置以启用 HTTPS

## 环境配置

### 前端配置

在 Vercel 中设置的环境变量会自动应用到前端应用。前端代码中的 `environment.ts` 文件会根据这些环境变量配置应用行为。

主要配置项包括：
- `apiBaseUrl`: 后端 API 的基础 URL
- `debugMode`: 是否启用调试模式
- `environment`: 当前环境（development/staging/production）

### 后端配置

后端服务通过 `.env` 文件进行配置，主要配置项包括：
- 数据库连接信息
- 服务器端口
- JWT 密钥
- CORS 允许的来源
- 日志级别

## 部署验证

部署完成后，进行以下验证步骤：

1. **访问前端应用**
   - 打开 Vercel 提供的前端 URL 或你的自定义域名
   - 确保应用能够正常加载
   - 检查控制台是否有错误信息

2. **验证 API 连接**
   - 尝试登录或注册新用户
   - 创建、编辑、删除书签，验证数据能够正确同步
   - 导出数据，验证数据完整性

3. **性能测试**
   - 检查页面加载速度
   - 测试 API 响应时间
   - 验证大数据量下的性能表现

## 常见问题与解决方案

1. **API 连接失败**
   - 检查 Vercel 中的 `VITE_API_BASE_URL` 环境变量是否正确
   - 确认后端服务是否正在运行：`pm2 status`
   - 检查 Nginx 配置和 SSL 证书
   - 验证 CORS 设置是否正确

2. **数据库连接错误**
   - 确认 MySQL 服务是否正在运行
   - 检查数据库凭证是否正确
   - 验证数据库用户权限是否足够

3. **部署时构建失败**
   - 检查 package.json 中的脚本配置
   - 确保所有依赖都已正确安装
   - 查看构建日志以获取详细错误信息

## 监控与维护

1. **前端监控**
   - 使用 Vercel Dashboard 监控前端应用的性能和错误
   - 配置自定义日志和错误跟踪

2. **后端监控**
   - 使用 PM2 监控后端服务：`pm2 monit`
   - 设置日志轮转和定期备份
   - 考虑使用监控工具如 Prometheus 和 Grafana

3. **定期维护**
   - 更新依赖包：`npm update`
   - 备份数据库：`mysqldump -u localnote_user -p localnote > backup.sql`
   - 监控服务器资源使用情况
   - 检查安全漏洞并应用补丁

## 总结

通过本指南，你已经成功地将 LocalNote 应用部署到了 Vercel（前端）和云服务器（后端），实现了完整的前后端分离架构。这种部署方式提供了更好的可扩展性、性能和维护性，同时也为将来的功能扩展打下了坚实的基础。