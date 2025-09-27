// DataService.ts - 数据服务接口定义
// 此接口为前端提供统一的数据访问方式，为二期MySQL数据库迁移做准备

// 核心数据类型定义
export interface BookmarkItem {
  id: string;
  title: string;
  type: 'webpage' | 'note' | 'image';
  url?: string;
  content?: string;
  imagePath?: string;
  timestamp: Date;
  createdAt?: Date;
  updatedAt?: Date;
  isStarred: boolean;
  category: string;
  description?: string;
  coverImage?: string;
  tags: string[];
  userId?: number;
  collectionId?: string | number;
}

// 收藏夹类型
export interface Collection {
  id?: number;
  name: string;
  count?: number;
  userId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// 标签类型
export interface Tag {
  id?: number;
  name: string;
  userId?: number;
  createdAt?: Date;
  lastUsed?: Date;
  usageCount?: number;
}

// 用户类型
export interface User {
  id?: number;
  username: string;
  email: string;
  passwordHash?: string;
  createdAt?: Date;
  lastLogin?: Date;
  isActive?: boolean;
  avatarUrl?: string;
}

// 笔记标签关联类型
export interface BookmarkTag {
  bookmarkId: number;
  tagId: number;
}

// 同步日志类型
export interface SyncLog {
  id?: number;
  userId: number;
  deviceId?: string;
  syncTime?: Date;
  status: 'success' | 'failed' | 'partial';
  details?: string;
}

// 数据服务接口
export interface DataService {
  // 笔记相关操作
  getBookmarks(userId: number): Promise<BookmarkItem[]>;
  getBookmarkById(id: string | number, userId: number): Promise<BookmarkItem | null>;
  createBookmark(bookmark: Omit<BookmarkItem, 'id'>, userId: number): Promise<BookmarkItem>;
  updateBookmark(id: string | number, bookmark: Partial<BookmarkItem>, userId: number): Promise<BookmarkItem>;
  deleteBookmark(id: string | number, userId: number): Promise<boolean>;
  getBookmarksByCollection(collectionId: string | number, userId: number): Promise<BookmarkItem[]>;
  getBookmarksByTag(tagId: string | number, userId: number): Promise<BookmarkItem[]>;
  searchBookmarks(query: string, userId: number): Promise<BookmarkItem[]>;
  getRecentBookmarks(userId: number, limit?: number): Promise<BookmarkItem[]>;
  getStarredBookmarks(userId: number): Promise<BookmarkItem[]>;
  toggleBookmarkStar(id: string | number, userId: number): Promise<boolean>;
  moveBookmarkToCollection(bookmarkId: string | number, collectionId: string | number, userId: number): Promise<boolean>;
  
  // 收藏夹相关操作
  getCollections(userId: number): Promise<Collection[]>;
  getCollectionById(id: string | number, userId: number): Promise<Collection | null>;
  createCollection(collection: Omit<Collection, 'id'>, userId: number): Promise<Collection>;
  updateCollection(id: string | number, collection: Partial<Collection>, userId: number): Promise<Collection>;
  deleteCollection(id: string | number, userId: number): Promise<boolean>;
  getCollectionCount(userId: number): Promise<{[key: string]: number}>;
  
  // 标签相关操作
  getTags(userId: number): Promise<Tag[]>;
  getTagById(id: string | number, userId: number): Promise<Tag | null>;
  createTag(tag: Omit<Tag, 'id'>, userId: number): Promise<Tag>;
  updateTag(id: string | number, tag: Partial<Tag>, userId: number): Promise<Tag>;
  deleteTag(id: string | number, userId: number): Promise<boolean>;
  getTagUsageCount(userId: number): Promise<Tag[]>;
  getRecentTags(userId: number, limit?: number): Promise<Tag[]>;
  addTagToBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean>;
  removeTagFromBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean>;
  
  // 用户相关操作
  getUserById(id: number): Promise<User | null>;
  getUserByUsername(username: string): Promise<User | null>;
  createUser(user: Omit<User, 'id'>): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User>;
  deleteUser(id: number): Promise<boolean>;
  authenticate(username: string, password: string): Promise<User | null>;
  
  // 同步相关操作
  logSyncEvent(log: Omit<SyncLog, 'id'>): Promise<SyncLog>;
  getSyncHistory(userId: number, limit?: number): Promise<SyncLog[]>;
  getLastSyncTime(userId: number): Promise<Date | null>;
  
  // 批量操作
  bulkCreateBookmarks(bookmarks: Omit<BookmarkItem, 'id'>[], userId: number): Promise<BookmarkItem[]>;
  bulkUpdateBookmarks(updates: Array<{id: string | number, data: Partial<BookmarkItem>}>, userId: number): Promise<boolean>;
  bulkDeleteBookmarks(ids: (string | number)[], userId: number): Promise<boolean>;
  
  // 工具方法
  initialize(): Promise<boolean>;
  exportData(userId: number): Promise<string>; // 返回JSON格式的数据
  importData(userId: number, data: string): Promise<boolean>; // 接受JSON格式的数据
  backupData(userId: number): Promise<string>; // 返回备份文件路径
  restoreData(userId: number, backupPath: string): Promise<boolean>;
}