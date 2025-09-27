// JsonDataService.ts - JSON数据服务实现
// 此实现使用JSON文件存储数据，为前端提供mock数据支持，为二期MySQL数据库迁移做准备

import type { DataService, BookmarkItem, Collection, Tag, User, SyncLog, BookmarkTag } from './DataService';
import dbJson from '../data/db.json';

// 模拟数据存储
let mockData = {
  bookmarks: [] as BookmarkItem[],
  collections: [] as Collection[],
  tags: [] as Tag[],
  users: [] as User[],
  bookmarkTags: [] as BookmarkTag[],
  syncLogs: [] as SyncLog[]
};

// 加载初始数据
function loadInitialData(): void {
  if (dbJson.bookmarks) {
    mockData.bookmarks = dbJson.bookmarks.map((bookmark: any) => ({
      ...bookmark,
      id: String(bookmark.id),
      createdAt: bookmark.createdAt ? new Date(bookmark.createdAt) : new Date(),
      updatedAt: bookmark.updatedAt ? new Date(bookmark.updatedAt) : new Date()
    }));
  }

  if (dbJson.collections) {
    mockData.collections = dbJson.collections.map((collection: any) => ({
      ...collection,
      createdAt: collection.createdAt ? new Date(collection.createdAt) : new Date(),
      updatedAt: collection.updatedAt ? new Date(collection.updatedAt) : new Date()
    }));
  }

  if (dbJson.tags) {
    mockData.tags = dbJson.tags.map((tag: any) => ({
      ...tag,
      createdAt: tag.createdAt ? new Date(tag.createdAt) : new Date(),
      lastUsed: tag.lastUsed ? new Date(tag.lastUsed) : new Date()
    }));
  }

  if (dbJson.users) {
    mockData.users = dbJson.users.map((user: any) => ({
      ...user,
      createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
      lastLogin: user.lastLogin ? new Date(user.lastLogin) : new Date()
    }));
  }

  // 如果没有用户数据，创建一个默认用户
  if (mockData.users.length === 0) {
    mockData.users.push({
      id: 1,
      username: 'demo',
      email: 'demo@example.com',
      passwordHash: 'demo_password_hash',
      createdAt: new Date(),
      lastLogin: new Date(),
      isActive: true
    });
  }

  // 如果没有收藏夹数据，创建默认收藏夹
  if (mockData.collections.length === 0) {
    mockData.collections.push(
      { id: 1, name: 'LocalNotes', count: 0, userId: 1, createdAt: new Date(), updatedAt: new Date() },
      { id: 2, name: '122收藏夹', count: 0, userId: 1, createdAt: new Date(), updatedAt: new Date() }
    );
  }

  // 更新收藏夹计数
  updateCollectionCounts();
}

// 更新收藏夹计数
function updateCollectionCounts(): void {
  const counts: { [key: string]: number } = {};
  mockData.bookmarks.forEach(bookmark => {
    if (bookmark.collectionId) {
      const id = String(bookmark.collectionId);
      counts[id] = (counts[id] || 0) + 1;
    }
  });

  mockData.collections.forEach(collection => {
    const id = String(collection.id);
    collection.count = counts[id] || 0;
  });
}

// 生成唯一ID
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

// 模拟异步操作的延迟
function delay<T>(value: T, ms: number = 300): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(value), ms));
}

export class JsonDataService implements DataService {
  constructor() {
    loadInitialData();
  }

  // 设置当前用户ID
  setUserId(_userId: number): void {
    // 此方法在JSON实现中不需要实际设置内部状态，因为用户ID通过API参数传递
  }

  // 笔记相关操作
  async getBookmarks(userId: number): Promise<BookmarkItem[]> {
    return delay(mockData.bookmarks.filter(b => b.userId === userId));
  }

  async getBookmarkById(id: string | number, userId: number): Promise<BookmarkItem | null> {
    const bookmark = mockData.bookmarks.find(b => String(b.id) === String(id) && b.userId === userId);
    return delay(bookmark || null);
  }

  async createBookmark(bookmark: Omit<BookmarkItem, 'id'>, userId: number): Promise<BookmarkItem> {
    const newBookmark: BookmarkItem = {
      ...bookmark,
      id: generateId(),
      userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockData.bookmarks.push(newBookmark);
    updateCollectionCounts();
    return delay(newBookmark);
  }

  async updateBookmark(id: string | number, bookmark: Partial<BookmarkItem>, userId: number): Promise<BookmarkItem> {
    const index = mockData.bookmarks.findIndex(b => String(b.id) === String(id) && b.userId === userId);
    if (index === -1) {
      throw new Error(`Bookmark with id ${id} not found`);
    }
    mockData.bookmarks[index] = {
      ...mockData.bookmarks[index],
      ...bookmark,
      updatedAt: new Date()
    };
    updateCollectionCounts();
    return delay(mockData.bookmarks[index]);
  }

  async deleteBookmark(id: string | number, userId: number): Promise<boolean> {
    const initialLength = mockData.bookmarks.length;
    mockData.bookmarks = mockData.bookmarks.filter(b => String(b.id) !== String(id) || b.userId !== userId);
    const deleted = initialLength !== mockData.bookmarks.length;
    if (deleted) {
      updateCollectionCounts();
      // 同时删除相关的标签关联
      mockData.bookmarkTags = mockData.bookmarkTags.filter(bt => String(bt.bookmarkId) !== String(id));
    }
    return delay(deleted);
  }

  async getBookmarksByCollection(collectionId: string | number, userId: number): Promise<BookmarkItem[]> {
    return delay(mockData.bookmarks.filter(b => String(b.collectionId) === String(collectionId) && b.userId === userId));
  }

  async getBookmarksByTag(tagId: string | number, userId: number): Promise<BookmarkItem[]> {
    const bookmarkIds = mockData.bookmarkTags
      .filter(bt => String(bt.tagId) === String(tagId))
      .map(bt => bt.bookmarkId);
    return delay(mockData.bookmarks.filter(b => 
      bookmarkIds.includes(Number(b.id)) && b.userId === userId
    ));
  }

  async searchBookmarks(query: string, userId: number): Promise<BookmarkItem[]> {
    const lowerQuery = query.toLowerCase();
    return delay(mockData.bookmarks.filter(b => 
      (b.title && b.title.toLowerCase().includes(lowerQuery)) ||
      (b.content && b.content.toLowerCase().includes(lowerQuery)) ||
      (b.description && b.description.toLowerCase().includes(lowerQuery))
    ).filter(b => b.userId === userId));
  }

  async getRecentBookmarks(userId: number, limit: number = 10): Promise<BookmarkItem[]> {
    return delay(
      mockData.bookmarks
        .filter(b => b.userId === userId)
        .sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime())
        .slice(0, limit)
    );
  }

  async getStarredBookmarks(userId: number): Promise<BookmarkItem[]> {
    return delay(mockData.bookmarks.filter(b => b.isStarred && b.userId === userId));
  }

  async toggleBookmarkStar(id: string | number, userId: number): Promise<boolean> {
    const bookmark = mockData.bookmarks.find(b => String(b.id) === String(id) && b.userId === userId);
    if (!bookmark) {
      return delay(false);
    }
    bookmark.isStarred = !bookmark.isStarred;
    bookmark.updatedAt = new Date();
    return delay(true);
  }

  async moveBookmarkToCollection(bookmarkId: string | number, collectionId: string | number, userId: number): Promise<boolean> {
    const bookmark = mockData.bookmarks.find(b => String(b.id) === String(bookmarkId) && b.userId === userId);
    if (!bookmark) {
      return delay(false);
    }
    bookmark.collectionId = collectionId;
    bookmark.updatedAt = new Date();
    updateCollectionCounts();
    return delay(true);
  }

  // 收藏夹相关操作
  async getCollections(userId: number): Promise<Collection[]> {
    return delay(mockData.collections.filter(c => c.userId === userId));
  }

  async getCollectionById(id: string | number, userId: number): Promise<Collection | null> {
    const collection = mockData.collections.find(c => String(c.id) === String(id) && c.userId === userId);
    return delay(collection || null);
  }

  async createCollection(collection: Omit<Collection, 'id'>, userId: number): Promise<Collection> {
    const newCollection: Collection = {
      ...collection,
      id: mockData.collections.length + 1,
      userId,
      count: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockData.collections.push(newCollection);
    return delay(newCollection);
  }

  async updateCollection(id: string | number, collection: Partial<Collection>, userId: number): Promise<Collection> {
    const index = mockData.collections.findIndex(c => String(c.id) === String(id) && c.userId === userId);
    if (index === -1) {
      throw new Error(`Collection with id ${id} not found`);
    }
    mockData.collections[index] = {
      ...mockData.collections[index],
      ...collection,
      updatedAt: new Date()
    };
    return delay(mockData.collections[index]);
  }

  async deleteCollection(id: string | number, userId: number): Promise<boolean> {
    const initialLength = mockData.collections.length;
    mockData.collections = mockData.collections.filter(c => String(c.id) !== String(id) || c.userId !== userId);
    const deleted = initialLength !== mockData.collections.length;
    
    // 如果收藏夹被删除，将其中的笔记移出该收藏夹
    if (deleted) {
      mockData.bookmarks.forEach(bookmark => {
        if (String(bookmark.collectionId) === String(id) && bookmark.userId === userId) {
          bookmark.collectionId = undefined;
          bookmark.updatedAt = new Date();
        }
      });
    }
    return delay(deleted);
  }

  async getCollectionCount(userId: number): Promise<{ [key: string]: number }> {
    const counts: { [key: string]: number } = {};
    mockData.collections
      .filter(c => c.userId === userId)
      .forEach(collection => {
        counts[String(collection.id)] = collection.count || 0;
      });
    return delay(counts);
  }

  // 标签相关操作
  async getTags(userId: number): Promise<Tag[]> {
    return delay(mockData.tags.filter(t => t.userId === userId));
  }

  async getTagById(id: string | number, userId: number): Promise<Tag | null> {
    const tag = mockData.tags.find(t => String(t.id) === String(id) && t.userId === userId);
    return delay(tag || null);
  }

  async createTag(tag: Omit<Tag, 'id'>, userId: number): Promise<Tag> {
    // 检查标签是否已存在
    let existingTag = mockData.tags.find(t => t.name === tag.name && t.userId === userId);
    if (existingTag) {
      existingTag.lastUsed = new Date();
      return delay(existingTag);
    }
    
    const newTag: Tag = {
      ...tag,
      id: mockData.tags.length + 1,
      userId,
      createdAt: new Date(),
      lastUsed: new Date()
    };
    mockData.tags.push(newTag);
    return delay(newTag);
  }

  async updateTag(id: string | number, tag: Partial<Tag>, userId: number): Promise<Tag> {
    const index = mockData.tags.findIndex(t => String(t.id) === String(id) && t.userId === userId);
    if (index === -1) {
      throw new Error(`Tag with id ${id} not found`);
    }
    mockData.tags[index] = {
      ...mockData.tags[index],
      ...tag,
      lastUsed: new Date()
    };
    return delay(mockData.tags[index]);
  }

  async deleteTag(id: string | number, userId: number): Promise<boolean> {
    const initialLength = mockData.tags.length;
    mockData.tags = mockData.tags.filter(t => String(t.id) !== String(id) || t.userId !== userId);
    const deleted = initialLength !== mockData.tags.length;
    
    // 如果标签被删除，同时删除相关的标签关联
    if (deleted) {
      mockData.bookmarkTags = mockData.bookmarkTags.filter(bt => String(bt.tagId) !== String(id));
    }
    return delay(deleted);
  }

  async getTagUsageCount(userId: number): Promise<Tag[]> {
    const tagUsage: { [key: string]: number } = {};
    mockData.bookmarkTags.forEach(bt => {
      tagUsage[String(bt.tagId)] = (tagUsage[String(bt.tagId)] || 0) + 1;
    });
    
    return delay(
      mockData.tags
        .filter(t => t.userId === userId)
        .map(tag => ({
          ...tag,
          usageCount: tagUsage[String(tag.id)] || 0
        }))
    );
  }

  async getRecentTags(userId: number, limit: number = 10): Promise<Tag[]> {
    return delay(
      mockData.tags
        .filter(t => t.userId === userId)
        .sort((a, b) => (b.lastUsed as Date).getTime() - (a.lastUsed as Date).getTime())
        .slice(0, limit)
    );
  }

  async addTagToBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean> {
    const existing = mockData.bookmarkTags.find(
      bt => String(bt.bookmarkId) === String(bookmarkId) && String(bt.tagId) === String(tagId)
    );
    if (existing) {
      return delay(true);
    }
    
    const bookmark = mockData.bookmarks.find(b => String(b.id) === String(bookmarkId) && b.userId === userId);
    const tag = mockData.tags.find(t => String(t.id) === String(tagId) && t.userId === userId);
    
    if (!bookmark || !tag) {
      return delay(false);
    }
    
    mockData.bookmarkTags.push({
      bookmarkId: Number(bookmarkId),
      tagId: Number(tagId)
    });
    
    // 更新标签的最后使用时间
    tag.lastUsed = new Date();
    
    return delay(true);
  }

  async removeTagFromBookmark(bookmarkId: string | number, tagId: string | number, _userId: number): Promise<boolean> {
    const initialLength = mockData.bookmarkTags.length;
    mockData.bookmarkTags = mockData.bookmarkTags.filter(
      bt => !(String(bt.bookmarkId) === String(bookmarkId) && String(bt.tagId) === String(tagId))
    );
    const removed = initialLength !== mockData.bookmarkTags.length;
    return delay(removed);
  }

  // 用户相关操作
  async getUserById(id: number): Promise<User | null> {
    const user = mockData.users.find(u => u.id === id);
    return delay(user || null);
  }

  async getUserByUsername(username: string): Promise<User | null> {
    const user = mockData.users.find(u => u.username === username);
    return delay(user || null);
  }

  async createUser(user: Omit<User, 'id'>): Promise<User> {
    const newUser: User = {
      ...user,
      id: mockData.users.length + 1,
      createdAt: new Date(),
      lastLogin: new Date(),
      isActive: true
    };
    mockData.users.push(newUser);
    return delay(newUser);
  }

  async updateUser(id: number, user: Partial<User>): Promise<User> {
    const index = mockData.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error(`User with id ${id} not found`);
    }
    mockData.users[index] = {
      ...mockData.users[index],
      ...user
    };
    return delay(mockData.users[index]);
  }

  async deleteUser(id: number): Promise<boolean> {
    const initialLength = mockData.users.length;
    mockData.users = mockData.users.filter(u => u.id !== id);
    const deleted = initialLength !== mockData.users.length;
    
    // 如果用户被删除，同时删除相关的所有数据
    if (deleted) {
      mockData.bookmarks = mockData.bookmarks.filter(b => b.userId !== id);
      mockData.collections = mockData.collections.filter(c => c.userId !== id);
      mockData.tags = mockData.tags.filter(t => t.userId !== id);
      // 不需要直接删除bookmarkTags，因为相关的bookmarks已经被删除
    }
    return delay(deleted);
  }

  async authenticate(username: string, _password: string): Promise<User | null> {
    // 模拟认证，实际应用中应使用密码哈希验证
    const user = mockData.users.find(u => u.username === username);
    return delay(user || null);
  }

  // 同步相关操作
  async logSyncEvent(log: Omit<SyncLog, 'id'>): Promise<SyncLog> {
    const newLog: SyncLog = {
      ...log,
      id: mockData.syncLogs.length + 1,
      syncTime: new Date()
    };
    mockData.syncLogs.push(newLog);
    return delay(newLog);
  }

  async getSyncHistory(userId: number, limit: number = 20): Promise<SyncLog[]> {
    return delay(
      mockData.syncLogs
        .filter(log => log.userId === userId)
        .sort((a, b) => (b.syncTime as Date).getTime() - (a.syncTime as Date).getTime())
        .slice(0, limit)
    );
  }

  async getLastSyncTime(userId: number): Promise<Date | null> {
    const userLogs = mockData.syncLogs.filter(log => log.userId === userId);
    if (userLogs.length === 0) {
      return delay(null);
    }
    const lastLog = userLogs.reduce((latest, current) => 
      (current.syncTime as Date).getTime() > (latest.syncTime as Date).getTime() ? current : latest
    );
    return delay(lastLog.syncTime as Date);
  }

  // 批量操作
  async bulkCreateBookmarks(bookmarks: Omit<BookmarkItem, 'id'>[], userId: number): Promise<BookmarkItem[]> {
    const newBookmarks: BookmarkItem[] = bookmarks.map(bookmark => ({
      ...bookmark,
      id: generateId(),
      userId,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    mockData.bookmarks = [...mockData.bookmarks, ...newBookmarks];
    updateCollectionCounts();
    return delay(newBookmarks);
  }

  async bulkUpdateBookmarks(updates: Array<{ id: string | number; data: Partial<BookmarkItem> }>, userId: number): Promise<boolean> {
    let success = true;
    updates.forEach(update => {
      const bookmark = mockData.bookmarks.find(b => String(b.id) === String(update.id) && b.userId === userId);
      if (bookmark) {
        Object.assign(bookmark, update.data, { updatedAt: new Date() });
      } else {
        success = false;
      }
    });
    updateCollectionCounts();
    return delay(success);
  }

  async bulkDeleteBookmarks(ids: (string | number)[], userId: number): Promise<boolean> {
    const initialLength = mockData.bookmarks.length;
    mockData.bookmarks = mockData.bookmarks.filter(b => 
      !ids.some(id => String(b.id) === String(id)) || b.userId !== userId
    );
    const deleted = initialLength !== mockData.bookmarks.length;
    if (deleted) {
      updateCollectionCounts();
      // 同时删除相关的标签关联
      mockData.bookmarkTags = mockData.bookmarkTags.filter(bt => 
        !ids.some(id => String(bt.bookmarkId) === String(id))
      );
    }
    return delay(deleted);
  }

  // 工具方法
  async initialize(): Promise<boolean> {
    loadInitialData();
    return delay(true);
  }

  async exportData(userId: number): Promise<string> {
    const exportData = {
      bookmarks: mockData.bookmarks.filter(b => b.userId === userId),
      collections: mockData.collections.filter(c => c.userId === userId),
      tags: mockData.tags.filter(t => t.userId === userId),
      bookmarkTags: mockData.bookmarkTags.filter(bt => {
        const bookmark = mockData.bookmarks.find(b => String(b.id) === String(bt.bookmarkId) && b.userId === userId);
        return !!bookmark;
      })
    };
    return delay(JSON.stringify(exportData, null, 2));
  }

  async importData(userId: number, data: string): Promise<boolean> {
    try {
      const importData = JSON.parse(data);
      
      // 处理导入的收藏夹
      if (importData.collections) {
        importData.collections.forEach((collection: any) => {
          const existing = mockData.collections.find(
            c => c.name === collection.name && c.userId === userId
          );
          if (!existing) {
            mockData.collections.push({
              ...collection,
              id: mockData.collections.length + 1,
              userId,
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
        });
      }
      
      // 处理导入的标签
      if (importData.tags) {
        importData.tags.forEach((tag: any) => {
          const existing = mockData.tags.find(
            t => t.name === tag.name && t.userId === userId
          );
          if (!existing) {
            mockData.tags.push({
              ...tag,
              id: mockData.tags.length + 1,
              userId,
              createdAt: new Date(),
              lastUsed: new Date()
            });
          }
        });
      }
      
      // 处理导入的笔记
      if (importData.bookmarks) {
        const newBookmarks = importData.bookmarks.map((bookmark: any) => ({
          ...bookmark,
          id: generateId(),
          userId,
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        mockData.bookmarks = [...mockData.bookmarks, ...newBookmarks];
      }
      
      // 处理导入的标签关联
      if (importData.bookmarkTags && importData.bookmarks) {
        // 这里简化处理，实际应用中需要重新映射ID
      }
      
      updateCollectionCounts();
      return delay(true);
    } catch (error) {
      console.error('Import data error:', error);
      return delay(false);
    }
  }

  async backupData(userId: number): Promise<string> {
    // 模拟备份，返回备份字符串
    // 在实际实现中，这里会保存导出的数据
    return delay(`backup_${userId}_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  }

  async restoreData(userId: number, backupPath: string): Promise<boolean> {
    // 模拟恢复，实际应用中应从文件读取数据
    console.log(`Restore data for user ${userId} from ${backupPath}`);
    return delay(true);
  }
}