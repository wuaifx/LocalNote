# AIToolReviewLab Git Flow + CI/CD 使用指南
# AIToolReviewLab Git Flow + CI/CD User Guide

## 最后更新时间: 2025-09-26
## Last Update Time: 2025-09-26

## 目录
## Table of Contents
- [1. 分支策略概述](#1-%E5%88%86%E6%94%AF%E7%AD%96%E7%95%A5%E6%A6%82%E8%BF%B0)
- [2. 核心分支说明](#2-%E6%A0%B8%E5%BF%83%E5%88%86%E6%94%AF%E8%AF%B4%E6%98%8E)
- [3. 协作流程详解](#3-%E5%8D%8F%E4%BD%9C%E6%B5%81%E7%A8%8B%E8%AF%A6%E8%A7%A3)
- [4. 版本管理规范](#4-%E7%89%88%E6%9C%AC%E7%AE%A1%E7%90%86%E8%A7%84%E8%8C%83)
- [5. Vercel 自动部署](#5-vercel-%E8%87%AA%E5%8A%A8%E9%83%A8%E7%BD%B2)
- [6. 常见问题与解决方案](#6-%E5%B8%B8%E8%A7%81%E9%97%AE%E9%A2%98%E4%B8%8E%E8%A7%A3%E5%86%B3%E6%96%B9%E6%A1%88)

## 1. 分支策略概述
## 1. Branch Strategy Overview

AIToolReviewLab 项目采用标准的 Git Flow 分支管理策略，结合 Vercel 的自动部署功能，实现清晰、高效的团队协作流程。本指南详细说明了如何正确使用这套工作流进行项目开发、测试和部署。

The AIToolReviewLab project adopts the standard Git Flow branch management strategy, combined with Vercel's automatic deployment capabilities, to achieve a clear and efficient team collaboration process. This guide details how to properly use this workflow for project development, testing, and deployment.

## 2. 核心分支说明
## 2. Core Branch Description

### 2.1 main 分支 (生产分支)
### 2.1 main Branch (Production Branch)

- **定位**：存放可发布的稳定代码，对应 Vercel 的 **Production (生产)** 环境。
- **用途**：仅用于发布生产版本，不直接进行开发。
- **保护机制**：应设置为受保护分支，只允许通过 Pull Request 合并代码。
- **版本管理**：每次合并后必须手动创建版本标签 (Tag)。

- **Positioning**: Stores stable, releasable code, corresponding to Vercel's **Production** environment.
- **Usage**: Only used for releasing production versions, no direct development.
- **Protection Mechanism**: Should be set as a protected branch, allowing code merging only through Pull Requests.
- **Version Management**: Must manually create version tags after each merge.

### 2.2 develop 分支 (开发集成分支)
### 2.2 develop Branch (Development Integration Branch)

- **定位**：开发主分支，所有已完成的功能在此集成，对应 Vercel 的 **Preview (测试预览)** 环境。
- **用途**：作为所有功能开发的基础分支，定期合并已完成的功能。
- **版本管理**：自动生成开发版本号，格式为：主版本号.次版本号.修订号-dev.构建号。

- **Positioning**: Main development branch where all completed features are integrated, corresponding to Vercel's **Preview** environment.
- **Usage**: Serves as the base branch for all feature development, regularly merging completed features.
- **Version Management**: Automatically generates development version numbers in the format: Major.Minor.Patch-dev.BuildNumber.

### 2.3 feature/* 分支 (功能开发分支)
### 2.3 feature/* Branch (Feature Development Branch)

- **定位**：用于开发新功能的临时分支。
- **创建**：从 develop 分支创建。
- **命名格式**：feature/开发者标识-功能描述 (如：feature/whs-login, feature/yq-footer)。
- **合并目标**：完成后合并回 develop 分支。

- **Positioning**: Temporary branches for developing new features.
- **Creation**: Created from the develop branch.
- **Naming Format**: feature/DeveloperIdentifier-FeatureDescription (e.g., feature/whs-login, feature/yq-footer).
- **Merge Target**: Merged back to the develop branch after completion.

### 2.4 hotfix/* 分支 (紧急修复分支)
### 2.4 hotfix/* Branch (Emergency Fix Branch)

- **定位**：用于快速修复生产环境 (main 分支) 中发现的紧急 Bug。
- **创建**：从 main 分支创建。
- **命名格式**：hotfix/开发者标识-修复描述 (如：hotfix/whs-fix-btn-style)。
- **合并目标**：完成后同时合并回 main 分支和 develop 分支。

- **Positioning**: Used for quickly fixing critical bugs found in the production environment (main branch).
- **Creation**: Created from the main branch.
- **Naming Format**: hotfix/DeveloperIdentifier-FixDescription (e.g., hotfix/whs-fix-btn-style).
- **Merge Targets**: Merged back to both main and develop branches after completion.

### 2.5 项目已创建分支列表
### 2.5 Project Created Branches List

#### 本地分支 (Local Branches)
- **main**：生产分支
- **develop**：开发集成分支
- **feature/whs-feature-adjust-directory-structure**：调整目录结构功能分支
- **yq-details-page-fix**：详情页修复分支 (注意：此分支命名不符合规范，建议改为 hotfix/yq-details-page-fix)

#### 远程分支 (Remote Branches)
- **origin/main**：远程生产分支
- **origin/develop**：远程开发集成分支
- **origin/feature/whs-feature-adjust-directory-structure**：远程调整目录结构功能分支
- **origin/whs-details-page-fix**：远程详情页修复分支 (注意：此分支命名不符合规范)
- **origin/yq-details-page-fix**：远程详情页修复分支 (注意：此分支命名不符合规范)

## 3. 协作流程详解
## 3. Detailed Collaboration Process

### 3.1 功能开发流程
### 3.1 Feature Development Process

1. **更新开发分支**
   ```bash
   git checkout develop
   git pull origin develop
   ```

2. **创建功能分支**
   ```bash
   git checkout -b feature/开发者标识-功能描述
   ```
   例如：
   ```bash
   git checkout -b feature/whs-login
   ```

3. **开发与提交**
   ```bash
   git add .
   git commit -m "feat: 描述你的功能开发内容"
   ```

4. **推送与 PR**
   ```bash
   git push -u origin feature/开发者标识-功能描述
   ```
   然后在 GitHub 上发起 Pull Request，目标分支为 develop。

5. **代码审查与合并**
   另一开发者进行代码审查，通过后合并到 develop 分支。

6. **自动部署到测试环境**
   合并后，Vercel 会自动部署 develop 分支到测试预览环境。

### 3.2 发布到生产流程
### 3.2 Release to Production Process

1. **更新主分支**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **合并开发分支**
   ```bash
   git merge --no-ff origin develop -m "chore: merge develop into main for release"
   ```

3. **创建版本标签**
   ```bash
   git tag -a v主版本号.次版本号.修订号 -m "Release version v主版本号.次版本号.修订号"
   ```
   例如：
   ```bash
   git tag -a v1.0.0 -m "Release version v1.0.0"
   ```

4. **推送标签**
   ```bash
   git push origin v主版本号.次版本号.修订号
   ```
   这会触发 Vercel 自动部署到生产环境。

### 3.3 紧急修复流程
### 3.3 Emergency Fix Process

1. **更新主分支**
   ```bash
   git checkout main
   git pull origin main
   ```

2. **创建修复分支**
   ```bash
   git checkout -b hotfix/开发者标识-修复描述
   ```
   例如：
   ```bash
   git checkout -b hotfix/yq-critical-bug
   ```

3. **修复与提交**
   ```bash
   git add .
   git commit -m "fix: 描述你的修复内容"
   ```

4. **合并到主分支**
   ```bash
   git checkout main
   git merge --no-ff origin hotfix/开发者标识-修复描述 -m "fix: merge hotfix for critical bug"
   ```

5. **创建新标签**
   ```bash
   git tag -a v主版本号.次版本号.新修订号 -m "Fix critical bug on production"
   ```
   例如：
   ```bash
   git tag -a v1.0.1 -m "Fix critical bug on production"
   ```

6. **推送标签**
   ```bash
   git push origin v主版本号.次版本号.新修订号
   ```

7. **同步到开发分支**
   ```bash
   git checkout develop
   git merge --no-ff origin hotfix/开发者标识-修复描述 -m "chore: sync hotfix to develop"
   git push origin develop
   ```

## 4. 版本管理规范
## 4. Version Management Specifications

### 4.1 版本号格式
### 4.1 Version Number Format

- **生产版本**：v主版本号.次版本号.修订号 (如 v1.2.3)
- **开发版本**：主版本号.次版本号.修订号-dev.构建号 (如 1.2.3-dev.456)
- **功能分支版本**：主版本号.次版本号.修订号-feature-标识-功能.构建号 (如 1.2.3-feature-whs-login.789)

- **Production Version**: vMajor.Minor.Patch (e.g., v1.2.3)
- **Development Version**: Major.Minor.Patch-dev.BuildNumber (e.g., 1.2.3-dev.456)
- **Feature Branch Version**: Major.Minor.Patch-feature-Identifier-Feature.BuildNumber (e.g., 1.2.3-feature-whs-login.789)

### 4.2 版本号递增规则
### 4.2 Version Number Increment Rules

- **主版本号**：进行不兼容的重大功能变更时递增 (如从 v1.2.3 到 v2.0.0)
- **次版本号**：新增向后兼容的功能时递增 (如从 v1.2.3 到 v1.3.0)
- **修订号**：进行向后兼容的问题修复时递增 (如从 v1.2.3 到 v1.2.4)

- **Major Version**: Increment when making incompatible major feature changes (e.g., from v1.2.3 to v2.0.0)
- **Minor Version**: Increment when adding backward-compatible features (e.g., from v1.2.3 to v1.3.0)
- **Patch Version**: Increment when making backward-compatible bug fixes (e.g., from v1.2.3 to v1.2.4)

## 5. Vercel 自动部署
## 5. Vercel Automatic Deployment

### 5.1 部署触发机制
### 5.1 Deployment Trigger Mechanism

- **main 分支**：推送到 main 分支或通过 PR 合并到 main 分支会触发 **Production (生产)** 环境的部署
- **develop 分支**：推送到 develop 分支会触发 **Preview (预览)** 环境的部署
- **feature/* 分支**：推送到 feature 分支会触发 **Preview (预览)** 环境的部署
- **hotfix/* 分支**：推送到 hotfix 分支会触发 **Preview (预览)** 环境的部署

- **main Branch**: Pushing to main branch or merging via PR into main branch triggers deployment to the **Production** environment
- **develop Branch**: Pushing to develop branch triggers deployment to the **Preview** environment
- **feature/* Branches**: Pushing to feature branches triggers deployment to the **Preview** environment
- **hotfix/* Branches**: Pushing to hotfix branches triggers deployment to the **Preview** environment

### 5.2 GitHub Secrets 配置
### 5.2 GitHub Secrets Configuration

在使用 CI/CD 工作流前，需要在 GitHub 仓库的 "Settings > Secrets and variables > Actions" 中添加以下环境变量：

Before using the CI/CD workflow, you need to add the following environment variables in your GitHub repository's "Settings > Secrets and variables > Actions":

#### 必需的 Secrets
#### Required Secrets

1. **VERCEL_TOKEN**
   - 用途：Vercel 的访问令牌，用于授权 GitHub Actions 执行部署操作
   - 获取方式：登录 Vercel 账户，进入 "Settings > Tokens" 页面创建

   - Purpose: Vercel access token for authorizing GitHub Actions to perform deployment operations
   - How to get: Log in to your Vercel account, go to "Settings > Tokens" page to create

2. **VERCEL_ORG_ID**
   - 用途：Vercel 组织 ID，标识您的 Vercel 账户
   - 获取方式：登录 Vercel 账户，进入项目设置的 "General" 选项卡

   - Purpose: Vercel organization ID that identifies your Vercel account
   - How to get: Log in to your Vercel account, go to the "General" tab in project settings

3. **VERCEL_PROJECT_ID**
   - 用途：Vercel 项目 ID，标识要部署的具体项目
   - 获取方式：登录 Vercel 账户，进入项目设置的 "General" 选项卡

   - Purpose: Vercel project ID that identifies the specific project to deploy
   - How to get: Log in to your Vercel account, go to the "General" tab in project settings

### 5.3 代码检查与测试
### 5.3 Code Checking and Testing

- 在本地开发过程中，建议配置代码检查工具 (如 ESLint) 和测试工具
- 在发起 PR 前，开发者应在本地运行 npm run lint 和 npm run test，确保代码质量
- CI/CD 工作流会自动运行这些检查

- During local development, it's recommended to configure code checking tools (like ESLint) and testing tools
- Before initiating a PR, developers should run npm run lint and npm run test locally to ensure code quality
- The CI/CD workflow will automatically run these checks

## 6. 常见问题与解决方案
## 6. Common Issues and Solutions

### 6.1 推送失败
### 6.1 Push Failure

- **问题**：无法推送到远程仓库，出现连接超时
- **解决方案**：检查网络连接，或稍后重试

- **Issue**: Unable to push to remote repository, connection timeout occurs
- **Solution**: Check network connection, or try again later

### 6.2 合并冲突
### 6.2 Merge Conflict

- **问题**：合并分支时出现冲突
- **解决方案**：手动解决冲突，然后提交更改
   ```bash
   # 解决冲突后
   git add .
   git commit -m "resolve conflicts"
   git push
   ```

- **Issue**: Conflicts occur when merging branches
- **Solution**: Manually resolve conflicts, then commit changes
   ```bash
   # After resolving conflicts
   git add .
   git commit -m "resolve conflicts"
   git push
   ```

### 6.3 部署失败
### 6.3 Deployment Failure

- **问题**：Vercel 部署失败
- **解决方案**：检查 GitHub Actions 日志，查看具体错误信息并修复

- **Issue**: Vercel deployment fails
- **Solution**: Check GitHub Actions logs, view specific error messages and fix them
### 6.4 本地分支代码更新问题
### 6.4 Local Branch Code Update Problem

whs-details-page-fix 这个本地分支代码是最新的，怎么更新其他本地和远程分支。develop是开发分支，whs-details-page-fix和yq-details-page-fix开发好代码后提交到whs-details-page-fix或whs-details-page-fix推送给yq-details-page-fix。develop提交到main触发自动部署。
一、先确保 whs-details-page-fix 包含最新代码
bash
# 切换到目标分支
git checkout whs-details-page-fix
# 拉取远程最新（如果多人协作）
git pull origin whs-details-page-fix
二、将 yq-details-page-fix 合并到 whs-details-page-fix
bash
# 切换到 whs-details-page-fix 分支（已在该分支可跳过）
git checkout whs-details-page-fix

# 合并 yq-details-page-fix 的代码
git merge yq-details-page-fix

# 若有冲突，解决后提交
git add .
git commit -m "合并 yq-details-page-fix 到 whs-details-page-fix"

# 推送更新到远程 whs-details-page-fix
git push origin whs-details-page-fix
# [或者](whs-details-page-fix 分支的代码推送到（合并到）yq-details-page-fix 分支)
将 whs-details-page-fix 推送到 yq-details-page-fix
bash
# 1. 切换到 yq-details-page-fix 分支
git checkout yq-details-page-fix

# 2. 合并 whs-details-page-fix 的最新代码
git merge whs-details-page-fix

# 3. 若有冲突，解决后提交
git add .
git commit -m "合并 whs-details-page-fix 到 yq-details-page-fix"

# 4. 推送更新到远程 yq-details-page-fix
git push origin yq-details-page-fix
三、更新 develop 分支（开发主分支）
bash
# 切换到 develop 分支
git checkout develop

# 合并 whs-details-page-fix 的最新代码
git merge whs-details-page-fix

# 解决冲突（若有）并提交
git add .
git commit -m "develop 合并 whs-details-page-fix 最新代码"

# 推送更新到远程 develop
git push origin develop
四、更新 main 分支（触发部署）
bash
# 切换到 main 分支
git checkout main

# 合并 develop 的最新代码（包含所有功能）
git merge develop

# 解决冲突（若有）并提交
git add .
git commit -m "main 合并 develop 代码，触发部署"

# 推送更新到远程 main（自动触发部署）
git push origin main
# 提示：
Your branch is ahead of 'origin/main' by 4 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
[执行：](git push origin yq-details-page-fix)


