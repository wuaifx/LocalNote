// 此实现使用RESTful API与后端服务通信，为前后端分离架构设计

import type { DataService, Collection, Tag, User, SyncLog, BookmarkItem } from './DataService';

class ApiDataService implements DataService {
  private apiBaseUrl: string;

  constructor(apiBaseUrl: string = '/api') {
    // 在生产环境中，应该从环境变量或配置文件中读取API地址
    // 对于Vercel部署的前端，这里会使用代理配置或绝对URL
    this.apiBaseUrl = apiBaseUrl;
  }

  // 设置当前用户ID
  setUserId(_userId: number): void {
    // 此方法在API实现中不需要实际设置内部状态，因为用户ID通过API参数传递
  }

  // 通用API请求方法
  private async request<T>(
    endpoint: string,
    method: string = 'GET',
    body?: any
  ): Promise<T> {
    try {
      const url = `${this.apiBaseUrl}${endpoint}`;
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          // 添加认证令牌
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        }
      };

      if (body) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(url, options);

      if (!response.ok) {
        throw new Error(`API request failed with status: ${response.status}`);
      }

      // 处理空响应体
      if (response.status === 204) {
        return {} as T;
      }

      return await response.json() as T;
    } catch (error) {
      console.error(`API request to ${endpoint} failed:`, error);
      // 在实际应用中，应该实现更完善的错误处理
      // 比如显示用户友好的错误信息或重试逻辑
      throw error;
    }
  }

  // 笔记相关操作
  getBookmarks(userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/bookmarks?user_id=${userId}`);
  }

  getBookmarkById(id: string | number, userId: number): Promise<BookmarkItem | null> {
    return this.request<BookmarkItem | null>(`/bookmarks/${id}?user_id=${userId}`);
  }

  createBookmark(bookmark: Omit<BookmarkItem, 'id'>, userId: number): Promise<BookmarkItem> {
    return this.request<BookmarkItem>('/bookmarks', 'POST', {
      ...bookmark,
      user_id: userId
    });
  }

  updateBookmark(id: string | number, bookmark: Partial<BookmarkItem>, _userId: number): Promise<BookmarkItem> {
    return this.request<BookmarkItem>(`/bookmarks/${id}`, 'PUT', bookmark);
  }

  deleteBookmark(id: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/bookmarks/${id}?user_id=${userId}`, 'DELETE');
  }

  getBookmarksByCollection(collectionId: string | number, userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/collections/${collectionId}/bookmarks?user_id=${userId}`);
  }

  getBookmarksByTag(tagId: string | number, userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/tags/${tagId}/bookmarks?user_id=${userId}`);
  }

  searchBookmarks(query: string, userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/bookmarks/search?q=${encodeURIComponent(query)}&user_id=${userId}`);
  }

  getRecentBookmarks(userId: number, limit: number = 10): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/bookmarks/recent?user_id=${userId}&limit=${limit}`);
  }

  getStarredBookmarks(userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>(`/bookmarks/starred?user_id=${userId}`);
  }

  toggleBookmarkStar(id: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/bookmarks/${id}/toggle-star?user_id=${userId}`, 'POST');
  }

  moveBookmarkToCollection(bookmarkId: string | number, collectionId: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/bookmarks/${bookmarkId}/move`, 'POST', {
      collection_id: collectionId,
      user_id: userId
    });
  }

  // 收藏夹相关操作
  getCollections(userId: number): Promise<Collection[]> {
    return this.request<Collection[]>(`/collections?user_id=${userId}`);
  }

  getCollectionById(id: string | number, userId: number): Promise<Collection | null> {
    return this.request<Collection | null>(`/collections/${id}?user_id=${userId}`);
  }

  createCollection(collection: Omit<Collection, 'id'>, userId: number): Promise<Collection> {
    return this.request<Collection>('/collections', 'POST', {
      ...collection,
      user_id: userId
    });
  }

  updateCollection(id: string | number, collection: Partial<Collection>, _userId: number): Promise<Collection> {
    return this.request<Collection>(`/collections/${id}`, 'PUT', collection);
  }

  deleteCollection(id: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/collections/${id}?user_id=${userId}`, 'DELETE');
  }

  getCollectionCount(userId: number): Promise<{ [key: string]: number }> {
    return this.request<{ [key: string]: number }>(`/collections/count?user_id=${userId}`);
  }

  // 标签相关操作
  getTags(userId: number): Promise<Tag[]> {
    return this.request<Tag[]>(`/tags?user_id=${userId}`);
  }

  getTagById(id: string | number, userId: number): Promise<Tag | null> {
    return this.request<Tag | null>(`/tags/${id}?user_id=${userId}`);
  }

  createTag(tag: Omit<Tag, 'id'>, userId: number): Promise<Tag> {
    return this.request<Tag>('/tags', 'POST', {
      ...tag,
      user_id: userId
    });
  }

  updateTag(id: string | number, tag: Partial<Tag>, _userId: number): Promise<Tag> {
    return this.request<Tag>(`/tags/${id}`, 'PUT', tag);
  }

  deleteTag(id: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/tags/${id}?user_id=${userId}`, 'DELETE');
  }

  getTagUsageCount(userId: number): Promise<Tag[]> {
    return this.request<Tag[]>(`/tags/usage?user_id=${userId}`);
  }

  getRecentTags(userId: number, limit: number = 10): Promise<Tag[]> {
    return this.request<Tag[]>(`/tags/recent?user_id=${userId}&limit=${limit}`);
  }

  addTagToBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/bookmarks/${bookmarkId}/tags`, 'POST', {
      tag_id: tagId,
      user_id: userId
    });
  }

  removeTagFromBookmark(bookmarkId: string | number, tagId: string | number, userId: number): Promise<boolean> {
    return this.request<boolean>(`/bookmarks/${bookmarkId}/tags/${tagId}`, 'DELETE', {
      user_id: userId
    });
  }

  // 用户相关操作
  getUserById(id: number): Promise<User | null> {
    return this.request<User | null>(`/users/${id}`);
  }

  getUserByUsername(username: string): Promise<User | null> {
    return this.request<User | null>(`/users?username=${encodeURIComponent(username)}`);
  }

  createUser(user: Omit<User, 'id'>): Promise<User> {
    return this.request<User>('/users', 'POST', user);
  }

  updateUser(id: number, user: Partial<User>): Promise<User> {
    return this.request<User>(`/users/${id}`, 'PUT', user);
  }

  deleteUser(id: number): Promise<boolean> {
    return this.request<boolean>(`/users/${id}`, 'DELETE');
  }

  authenticate(username: string, password: string): Promise<User | null> {
    return this.request<User | null>('/auth/login', 'POST', {
      username,
      password
    });
  }

  // 同步相关操作
  logSyncEvent(log: Omit<SyncLog, 'id'>): Promise<SyncLog> {
    return this.request<SyncLog>('/sync/logs', 'POST', log);
  }

  getSyncHistory(userId: number, limit: number = 10): Promise<SyncLog[]> {
    return this.request<SyncLog[]>(`/sync/logs?user_id=${userId}&limit=${limit}`);
  }

  getLastSyncTime(userId: number): Promise<Date | null> {
    return this.request<string | null>(`/sync/last-time?user_id=${userId}`)
      .then(timeStr => timeStr ? new Date(timeStr) : null);
  }

  // 批量操作
  bulkCreateBookmarks(bookmarks: Omit<BookmarkItem, 'id'>[], userId: number): Promise<BookmarkItem[]> {
    return this.request<BookmarkItem[]>('/bookmarks/bulk', 'POST', {
      bookmarks,
      user_id: userId
    });
  }

  bulkUpdateBookmarks(updates: Array<{ id: string | number, data: Partial<BookmarkItem> }>, userId: number): Promise<boolean> {
    return this.request<boolean>('/bookmarks/bulk-update', 'POST', {
      updates,
      user_id: userId
    });
  }

  bulkDeleteBookmarks(ids: (string | number)[], userId: number): Promise<boolean> {
    return this.request<boolean>('/bookmarks/bulk-delete', 'POST', {
      ids,
      user_id: userId
    });
  }

  // 工具方法
  initialize(): Promise<boolean> {
    // 在API服务中，初始化可能包括检查连接状态、获取配置等
    return Promise.resolve(true);
  }

  exportData(userId: number): Promise<string> {
    return this.request<string>(`/export?user_id=${userId}`);
  }

  importData(userId: number, data: string): Promise<boolean> {
    return this.request<boolean>('/import', 'POST', {
      data,
      user_id: userId
    });
  }

  backupData(userId: number): Promise<string> {
    return this.request<string>(`/backup?user_id=${userId}`);
  }

  restoreData(userId: number, backupPath: string): Promise<boolean> {
    return this.request<boolean>('/restore', 'POST', {
      backup_path: backupPath,
      user_id: userId
    });
  }
}

export { ApiDataService };