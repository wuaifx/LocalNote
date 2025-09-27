import { useState, useEffect } from 'react'
import './App.css'
import { DataServiceFactory } from './services/DataServiceFactory';
import type { BookmarkItem } from './services/DataService';

// Mock data
const initialBookmarks: BookmarkItem[] = [
  {
    id: '1',
    title: 'Webpage: www.baidu.com',
    type: 'webpage',
    url: 'https://www.baidu.com',
    timestamp: new Date(Date.now() - 3600000),
    isStarred: false,
    category: '设计开发的收藏夹',
    description: '',
    coverImage: '',
    tags: []
  },
  {
    id: '2',
    title: 'Webpage: www.yanshi.com',
    type: 'webpage',
    url: 'https://www.yanshi.com',
    timestamp: new Date(Date.now() - 7200000),
    isStarred: false,
    category: '设计开发的收藏夹',
    description: '',
    coverImage: '',
    tags: []
  },
  {
    id: '3',
    title: '测试图片11111.png',
    type: 'image',
    imagePath: '/test-image-1.png',
    timestamp: new Date(Date.now() - 10800000),
    isStarred: false,
    category: '设计开发的收藏夹',
    description: '',
    coverImage: '',
    tags: []
  },
  {
    id: '4',
    title: '演示本地收藏功能及沙盒功能',
    type: 'note',
    content: '这是一条测试笔记内容，演示本地收藏功能',
    timestamp: new Date(Date.now() - 14400000),
    isStarred: false,
    category: '设计开发的收藏夹',
    description: '',
    coverImage: '',
    tags: []
  },
  {
    id: '5',
    title: '测试本地收藏功能及同步处理',
    type: 'note',
    content: '这是另一条测试笔记内容，用于测试本地收藏功能',
    timestamp: new Date(Date.now() - 18000000),
    isStarred: false,
    category: '设计开发的收藏夹',
    description: '',
    coverImage: '',
    tags: []
  }
];

// Categories with icons
const categories = [
  { name: '未分类', count: 0, icon: '📁' },
  { name: '所有', count: 5, icon: '📋' },
  { name: '星标', count: 0, icon: '⭐' },
  { name: '今日', count: 5, icon: '📅' }
];

// Collections with icons
const collections = [
  { name: '设计开发的收藏夹', count: 5, icon: '💻' },
  { name: '122收藏夹', count: 0, icon: '📂' }
];

function App() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(initialBookmarks);
  const [dataService] = useState(() => DataServiceFactory.createFrontendDataService());
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  // 初始化数据服务和加载数据
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // 初始化数据服务
        await dataService.initialize();
        
        // 加载书签数据
        const loadedBookmarks = await dataService.getBookmarks(1);
        if (loadedBookmarks && loadedBookmarks.length > 0) {
          setBookmarks(loadedBookmarks);
        }
      } catch (error) {
        console.error('Failed to initialize app data:', error);
        // 在初始化失败时，保留初始的模拟数据
      }
    };

    initializeApp();
  }, [dataService]);
  const [selectedCategory, setSelectedCategory] = useState('今日');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Partial<BookmarkItem>>({});
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [selectedBookmarkId, setSelectedBookmarkId] = useState<string | null>(null);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [isSaving, setIsSaving] = useState(false);
  const [showMoveCollectionModal, setShowMoveCollectionModal] = useState(false);
  const [collectionSearch, setCollectionSearch] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [allTags, setAllTags] = useState<string[]>([]);
  const [recentTags, setRecentTags] = useState<string[]>([]);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [selectedNote, setSelectedNote] = useState<BookmarkItem | null>(null);
  const [showReadingModeDropdown, setShowReadingModeDropdown] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  const [showQuickNoteModal, setShowQuickNoteModal] = useState(false);
  const [quickNoteContent, setQuickNoteContent] = useState('');
  const [quickNoteNumber, setQuickNoteNumber] = useState(5);
  const [quickNoteTags, setQuickNoteTags] = useState<string[]>([]);
  const [quickNoteTagInput, setQuickNoteTagInput] = useState('');
  const [showQuickNoteTagSuggestions, setShowQuickNoteTagSuggestions] = useState(false);
  const [quickNoteTagSuggestions, setQuickNoteTagSuggestions] = useState<string[]>([]);
  const [quickNoteCollection, setQuickNoteCollection] = useState('未分类');
  const [showCollectionDropdown, setShowCollectionDropdown] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: {completed: boolean, fileName: string}}>({});
  const [showCreateCollectionInput, setShowCreateCollectionInput] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [selectedImage, setSelectedImage] = useState<BookmarkItem | null>(null);
  const [showImageDetailedView, setShowImageDetailedView] = useState(false);
  const [showImageReadingModeDropdown, setShowImageReadingModeDropdown] = useState(false);
  const [showImageMenuDropdown, setShowImageMenuDropdown] = useState(false);
  const [showImageCollectionDropdown, setShowImageCollectionDropdown] = useState(false);
  
  // 筛选、排序和视图模式相关状态
  const [selectedFilterType, setSelectedFilterType] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState('newest');
  const [viewMode, setViewMode] = useState('list');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showViewDropdown, setShowViewDropdown] = useState(false);

  // Format time difference for display
  const formatTimeDifference = (timestamp: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}秒前`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}分钟前`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}小时前`;
    return `${Math.floor(diffInSeconds / 86400)}天前`;
  };

  // Open note in detailed view
  const openNoteInDetailedView = (bookmark: BookmarkItem) => {
    setSelectedNote(bookmark);
  };

  // Open image in detailed view
  const openImageInDetailedView = (bookmark: BookmarkItem) => {
    setSelectedImage(bookmark);
    setShowImageDetailedView(true);
  };

  // Bookmark filtering is handled within the IIFE function below

  // Toggle star status
  const toggleStar = async (id: string) => {
    try {
      // 先更新本地状态以提供即时反馈
      const updatedBookmarks = bookmarks.map(bookmark => 
        bookmark.id === id ? { ...bookmark, isStarred: !bookmark.isStarred } : bookmark
      );
      setBookmarks(updatedBookmarks);
      
      // 然后调用API更新后端数据
      await dataService.toggleBookmarkStar(id, 1);
    } catch (error) {
      console.error('Failed to toggle star status:', error);
      // 如果API调用失败，回滚本地状态
      setBookmarks(bookmarks.map(bookmark => 
        bookmark.id === id ? { ...bookmark, isStarred: !bookmark.isStarred } : bookmark
      ));
      showNotification('更新星标状态失败，请重试。', 'error');
    }
  };

  // Add new URL
  const handleAddUrl = () => {
    setEditingBookmark({
      type: 'webpage',
      title: '',
      url: '',
      category: '设计开发的收藏夹',
      timestamp: new Date(),
      isStarred: false,
      tags: [],
      description: '',
      coverImage: ''
    });
    setShowEditModal(true);
    setIsDropdownOpen(false);
  };

  // Save bookmark
  const saveBookmark = async () => {
    if (!editingBookmark.url && editingBookmark.type === 'webpage') return;
    if (!editingBookmark.title?.trim()) return;
    
    setIsSaving(true);
    
    try {
      if (editingBookmark.id) {
        // Update existing bookmark
        const updatedBookmark = await dataService.updateBookmark(editingBookmark.id, editingBookmark, 1);
        setBookmarks(bookmarks.map(bookmark => 
          bookmark.id === updatedBookmark.id ? updatedBookmark : bookmark
        ));
      } else {
        // Create new bookmark
        const newBookmarkData = {
          title: editingBookmark.title || `Webpage: ${editingBookmark.url ? extractDomain(editingBookmark.url) : 'Untitled'}`,
          type: editingBookmark.type || 'webpage',
          url: editingBookmark.url ? normalizeUrl(editingBookmark.url) : undefined,
          content: editingBookmark.content,
          imagePath: editingBookmark.imagePath,
          timestamp: new Date(),
          isStarred: editingBookmark.isStarred || false,
          category: editingBookmark.category || '设计开发的收藏夹',
          description: editingBookmark.description || '',
          coverImage: editingBookmark.coverImage || '',
          tags: editingBookmark.tags || []
        };

        const newBookmark = await dataService.createBookmark(newBookmarkData, 1);
        setBookmarks([newBookmark, ...bookmarks]);
      }
      
      setShowEditModal(false);
      setIsSaving(false);
      setEditingBookmark({});
      
      // Show save notification
      showSaveNotificationMessage();
    } catch (error) {
      console.error('Failed to save bookmark:', error);
      showNotification('保存失败，请重试。', 'error');
      setIsSaving(false);
    }
  };
  
  // Save notification
  const showSaveNotificationMessage = () => {
    setShowSaveNotification(true);
    setTimeout(() => {
      setShowSaveNotification(false);
    }, 3000);
  };

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const fileName = file.name;
    
    // Add to upload progress state
    setUploadProgress(prev => ({
      ...prev,
      [fileName]: { completed: false, fileName }
    }));

    try {
      // 对于前后端分离架构，这里应该是：
      // 1. 先读取文件以显示预览
      const reader = new FileReader();
      await new Promise<void>((resolve, reject) => {
        reader.onload = () => resolve();
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. 模拟上传进度
      for (let progress = 0; progress <= 100; progress += 20) {
        await new Promise(resolve => setTimeout(resolve, 200));
        // Progress is simulated visually without state updates
      }

      // 3. 在实际应用中，这里应该上传文件到服务器
      // 由于我们已经实现了前后端分离，这里创建一个临时的书签对象
      // 在真实场景中，应该先上传文件获取URL，然后创建书签
      
      const newBookmarkData = {
        title: fileName,
        type: 'image' as const,
        imagePath: reader.result as string, // 在实际应用中，这应该是服务器返回的文件URL
        timestamp: new Date(),
        isStarred: false,
        category: '未分类',
        description: '',
        coverImage: '',
        tags: []
      };

      // 4. 使用数据服务创建书签
      const newBookmark = await dataService.createBookmark(newBookmarkData, 1);
      setBookmarks([newBookmark, ...bookmarks]);
      showSaveNotificationMessage();
      
      // Update progress to completed
      setUploadProgress(prev => ({
        ...prev,
        [fileName]: { completed: true, fileName }
      }));
    } catch (error) {
      console.error('Error uploading file:', error);
    }
    
    // Clear upload progress after 3 seconds
    setTimeout(() => {
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileName];
        return newProgress;
      });
    }, 3000);
    
    // Reset file input
    e.target.value = '';
  };
  
  // Handle quick note button click
  const handleAddQuickNote = () => {
    setQuickNoteContent('');
    setQuickNoteTags([]);
    setQuickNoteTagInput('');
    setShowQuickNoteTagSuggestions(false);
    // Set default tag suggestions for quick notes
    setQuickNoteTagSuggestions(['信息', '演示']);
    setShowQuickNoteModal(true);
    setIsDropdownOpen(false);
  };
  
  // Save quick note
  const saveQuickNote = async () => {
    if (!quickNoteContent.trim()) return;
    
    setIsSaving(true);
    
    try {
      const contentPreview = quickNoteContent.substring(0, 10);
      const newBookmarkData = {
        title: `演示${contentPreview}${contentPreview.length < quickNoteContent.length ? '...' : ''}`,
        type: 'note' as const,
        content: quickNoteContent,
        timestamp: new Date(),
        isStarred: false,
        category: quickNoteCollection,
        description: '',
        coverImage: '',
        tags: quickNoteTags
      };
      
      const newBookmark = await dataService.createBookmark(newBookmarkData, 1);
      setBookmarks([newBookmark, ...bookmarks]);
      setShowQuickNoteModal(false);
      setIsSaving(false);
      setQuickNoteNumber(prev => prev + 1);
      
      // Show save notification
      showSaveNotificationMessage();
    } catch (error) {
      console.error('Failed to save quick note:', error);
      showNotification('保存快速笔记失败，请重试。', 'error');
      setIsSaving(false);
    }
  };
  
  // Open bookmark in browser
  const openBookmark = (url?: string) => {
    if (url) {
      window.open(url, '_blank');
    }
  };

  // Download image
  const downloadImage = () => {
    if (selectedImage && selectedImage.imagePath) {
      // Create a temporary anchor element
      const link = document.createElement('a');
      link.href = selectedImage.imagePath;
      link.download = selectedImage.title;
      
      // Append the link to the document body
      document.body.appendChild(link);
      
      // Trigger the download
      link.click();
      
      // Clean up and remove the link
      document.body.removeChild(link);
    }
  };

  // Extract domain from URL for display
  const extractDomain = (url: string) => {
    let domain = url;
    if (url.startsWith('http://')) domain = url.substring(7);
    if (url.startsWith('https://')) domain = url.substring(8);
    if (domain.includes('/')) domain = domain.split('/')[0];
    return domain;
  };

  // Normalize URL to ensure it has http/https
  const normalizeUrl = (url: string) => {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  };

  // Handle right click to show context menu
  const handleRightClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setSelectedBookmarkId(id);
    setContextMenuPosition({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  // Close context menu when clicking elsewhere
  useEffect(() => {
    const handleClickOutside = () => setShowContextMenu(false);
    if (showContextMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showContextMenu]);

  // Handle click outside for tag suggestions
  useEffect(() => {
    const handleClickOutside = () => setShowTagSuggestions(false);
    if (showTagSuggestions) {
      setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
      }, 0);
    }
  }, [showTagSuggestions]);

  // Load all tags from bookmarks
  useEffect(() => {
    const tags = new Set<string>();
    bookmarks.forEach(bookmark => {
      if (bookmark.tags) {
        bookmark.tags.forEach(tag => tags.add(tag));
      }
    });
    setAllTags(Array.from(tags));
  }, [bookmarks]);

  // Load recent tags (last 10 used tags)
  useEffect(() => {
    // This is a mock implementation. In a real app, you would track recently used tags.
    const recent = ['技术', '学习', '生活', '工作', '灵感'];
    setRecentTags(recent);
  }, []);

  // 处理菜单下拉项点击
  const handleMenuDropdownItemClick = (action: string) => {
    setShowMenuDropdown(false);
    
    switch (action) {
      case 'export':
        handleExportContent();
        break;
      case 'copy-link':
        handleCopyLink();
        break;
      // 其他菜单项的处理逻辑可以在这里添加
      default:
        break;
    }
  };

  // 处理内容导出
  const handleExportContent = () => {
    // 使用DataServiceFactory创建适当的数据服务实例
    const dataService = DataServiceFactory.createFrontendDataService();
    
    dataService.exportData(1).then((jsonData) => {
      // 创建Blob对象
      const blob = new Blob([jsonData], { type: 'application/json' });
      
      // 创建下载链接
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `localnote_export_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      
      // 触发下载
      document.body.appendChild(link);
      link.click();
      
      // 清理
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      // 显示导出成功通知
      showNotification('数据导出成功！');
    }).catch((error) => {
      console.error('Export error:', error);
      showNotification('数据导出失败，请重试。');
    });
  };

  // 处理复制链接
  const handleCopyLink = () => {
    if (selectedBookmarkId) {
      const bookmark = bookmarks.find(b => b.id === selectedBookmarkId);
      if (bookmark && bookmark.url) {
        navigator.clipboard.writeText(bookmark.url).then(() => {
          showNotification('链接已复制到剪贴板！');
        }).catch(() => {
          showNotification('复制链接失败，请重试。');
        });
      }
    }
  };

  // 显示通知
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    // 创建通知元素并使用CSS类
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // 添加到文档
    document.body.appendChild(notification);
    
    // 设置自动消失的动画
    setTimeout(() => {
      notification.style.opacity = '0';
      
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 500);
    }, 3000);
  };

  // Edit bookmark
  const editBookmark = () => {
    if (selectedBookmarkId) {
      const bookmark = bookmarks.find(b => b.id === selectedBookmarkId);
      if (bookmark) {
        setEditingBookmark({...bookmark});
        setShowEditModal(true);
        setShowContextMenu(false);
      }
    }
  };

  // Move to collection
  const moveToCollection = () => {
    if (selectedBookmarkId) {
      const bookmark = bookmarks.find(b => b.id === selectedBookmarkId);
      if (bookmark) {
        setEditingBookmark({...bookmark});
        setShowMoveCollectionModal(true);
        setShowContextMenu(false);
        // Clear search when opening modal
        setCollectionSearch('');
      }
    }
  };

  // Create new collection
  const createNewCollection = () => {
    if (newCollectionName.trim()) {
      // Check if collection already exists
      if (!collections.find(c => c.name === newCollectionName.trim())) {
        // Add new collection
        collections.push({ name: newCollectionName.trim(), count: 0 });
        
        // If we're editing a bookmark, move it to the new collection
        if (editingBookmark && selectedBookmarkId) {
          setBookmarks(bookmarks.map(bookmark => 
            bookmark.id === selectedBookmarkId
              ? {
                  ...bookmark,
                  category: newCollectionName.trim(),
                  timestamp: new Date()
                }
              : bookmark
          ));
          
          // Show save notification
          setShowSaveNotification(true);
          setTimeout(() => setShowSaveNotification(false), 2000);
        }
        
        // Reset form
        setNewCollectionName('');
        setShowCreateCollectionInput(false);
        setShowMoveCollectionModal(false);
      }
    }
  };
  
  // Handle create collection input
  const handleCreateCollectionInput = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      createNewCollection();
    } else if (e.key === 'Escape') {
      setShowCreateCollectionInput(false);
      setNewCollectionName('');
    }
  };
  
  // Select collection
  const selectCollection = (collection: string) => {
    if (editingBookmark) {
      setEditingBookmark({...editingBookmark, category: collection});
      
      if (selectedBookmarkId) {
        setBookmarks(bookmarks.map(bookmark => 
          bookmark.id === selectedBookmarkId
            ? {
                ...bookmark,
                category: collection,
                timestamp: new Date()
              }
            : bookmark
        ));
      }
      
      // Show save notification
      setShowSaveNotification(true);
      setTimeout(() => setShowSaveNotification(false), 2000);
      
      setShowMoveCollectionModal(false);
    }
  };

  // Add tag for bookmarks
  const addTag = (tag: string) => {
    if (!tag.trim() || !editingBookmark) return;
    
    const trimmedTag = tag.trim();
    const tags = editingBookmark.tags || [];
    if (!tags.includes(trimmedTag)) {
      setEditingBookmark({...editingBookmark, tags: [...tags, trimmedTag]});
      
      // Add to recent tags
      if (!recentTags.includes(trimmedTag)) {
        const updatedRecent = [trimmedTag, ...recentTags].slice(0, 10);
        setRecentTags(updatedRecent);
      }
      
      // Add to all tags
      if (!allTags.includes(trimmedTag)) {
        setAllTags([...allTags, trimmedTag]);
      }
    }
    
    setTagInput('');
  };
  
  // Add tag for quick notes
  const addQuickNoteTag = (tag: string) => {
    if (!tag.trim()) return;
    
    const trimmedTag = tag.trim();
    if (!quickNoteTags.includes(trimmedTag)) {
      setQuickNoteTags([...quickNoteTags, trimmedTag]);
      
      // Add to recent tags
      if (!recentTags.includes(trimmedTag)) {
        const updatedRecent = [trimmedTag, ...recentTags].slice(0, 10);
        setRecentTags(updatedRecent);
      }
      
      // Add to all tags
      if (!allTags.includes(trimmedTag)) {
        setAllTags([...allTags, trimmedTag]);
      }
    }
    
    setQuickNoteTagInput('');
    setShowQuickNoteTagSuggestions(false);
  };

  // Remove tag
  const removeTag = (tagToRemove: string) => {
    if (!editingBookmark) return;
    
    const tags = editingBookmark.tags || [];
    setEditingBookmark({...editingBookmark, tags: tags.filter(tag => tag !== tagToRemove)});
  };

  // Handle tag input
  const handleTagInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTagInput(value);
  };

  // Handle tag key press
  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(tagInput);
    }
  };
  
  // Handle quick note tag key press
  const handleQuickNoteTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addQuickNoteTag(quickNoteTagInput);
    }
  };
  
  // Handle quick note tag input
  const handleQuickNoteTagInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuickNoteTagInput(value);
    setShowQuickNoteTagSuggestions(true);
  };

  // Filtered tags for suggestions - always sort alphabetically
  const filteredTagSuggestions = allTags
    .filter(tag => 
      tag.toLowerCase().includes(tagInput.toLowerCase()) && 
      !(editingBookmark?.tags || []).includes(tag)
    )
    .sort((a, b) => a.localeCompare(b));

  // Show tag suggestions when input has value
  useEffect(() => {
    setShowTagSuggestions(tagInput.trim().length > 0);
  }, [tagInput]);

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarExpanded ? 'expanded' : 'collapsed'}`}>
        <div className="sidebar-header">
          <div className="title-container">
            <h2>LocalNote</h2>
          </div>
          <button 
            className="sidebar-toggle-btn"
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            title={sidebarExpanded ? "收起侧边栏" : "展开侧边栏"}
          >
            {sidebarExpanded ? "◀" : "▶"}
          </button>
        </div>
        
        <div className="category-list">
          {categories.map((category) => (
            <div 
              key={category.name}
              className={`category-item ${selectedCategory === category.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.name)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
              <span className="category-count">{category.count}</span>
            </div>
          ))}
        </div>
        
        <div className="collections-section">
          <div className="section-header">
            <span className="section-icon">📚</span>
            <h3>收藏夹</h3>
            <button className="expand-btn">⌄</button>
          </div>
          <div className="collection-list">
            {collections.map((collection) => (
              <div 
                key={collection.name}
                className={`collection-item ${selectedCategory === collection.name ? 'active' : ''}`}
                onClick={() => setSelectedCategory(collection.name)}
              >
                <span className="collection-name">{collection.name}</span>
                <span className="collection-count">{collection.count}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="sidebar-footer">
          <button className="settings-btn">⚙️</button>
          <button 
            className="add-collection-btn"
            onClick={() => setShowCreateCollectionInput(true)}
          >
            +
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="search-container">
            <input
              type="text"
              placeholder="搜索 (Ctrl+/)"
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="top-actions">
            <div className="status-info">
              <span>已选择 0</span>
              <span className="separator">|</span>
              <span>总共 {bookmarks.length}</span>
            </div>
            
            {/* 筛选按钮 */}
            <div className="dropdown-wrapper">
              <button 
                className="filter-btn"
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              >
                筛选 ▼
              </button>
              {showFilterDropdown && (
                <div className="filter-dropdown dropdown-menu">
                  <div 
                    className={`dropdown-menu-item ${selectedFilterType === null ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedFilterType(null);
                      setShowFilterDropdown(false);
                    }}
                  >
                    不限
                  </div>
                  <div 
                    className={`dropdown-menu-item ${selectedFilterType === 'webpage' ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedFilterType('webpage');
                      setShowFilterDropdown(false);
                    }}
                  >
                    网页
                  </div>
                  <div 
                    className={`dropdown-menu-item ${selectedFilterType === 'note' ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedFilterType('note');
                      setShowFilterDropdown(false);
                    }}
                  >
                    笔记
                  </div>
                  <div 
                    className={`dropdown-menu-item ${selectedFilterType === 'image' ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedFilterType('image');
                      setShowFilterDropdown(false);
                    }}
                  >
                    图片
                  </div>
                </div>
              )}
            </div>
            
            {/* 排序按钮 */}
            <div className="dropdown-wrapper">
              <button 
                className="sort-btn"
                onClick={() => setShowSortDropdown(!showSortDropdown)}
              >
                按更新日期从新到旧 ▼
              </button>
              {showSortDropdown && (
                <div className="sort-dropdown dropdown-menu">
                  <div 
                    className={`dropdown-menu-item ${sortOrder === 'newest' ? 'active' : ''}`}
                    onClick={() => {
                      setSortOrder('newest');
                      setShowSortDropdown(false);
                    }}
                  >
                    按创建时间从新到旧
                  </div>
                  <div 
                    className={`dropdown-menu-item ${sortOrder === 'oldest' ? 'active' : ''}`}
                    onClick={() => {
                      setSortOrder('oldest');
                      setShowSortDropdown(false);
                    }}
                  >
                    按创建时间从旧到新
                  </div>
                  <div 
                    className={`dropdown-menu-item ${sortOrder === 'title_asc' ? 'active' : ''}`}
                    onClick={() => {
                      setSortOrder('title_asc');
                      setShowSortDropdown(false);
                    }}
                  >
                    按标题 A-Z
                  </div>
                  <div 
                    className={`dropdown-menu-item ${sortOrder === 'title_desc' ? 'active' : ''}`}
                    onClick={() => {
                      setSortOrder('title_desc');
                      setShowSortDropdown(false);
                    }}
                  >
                    按标题 Z-A
                  </div>
                </div>
              )}
            </div>
            
            {/* 列表显示按钮 */}
            <div className="dropdown-wrapper">
              <button 
                className="view-mode-btn"
                onClick={() => setShowViewDropdown(!showViewDropdown)}
              >
                紧凑列表 ▼
              </button>
              {showViewDropdown && (
                <div className="view-dropdown dropdown-menu">
                  <div 
                    className={`dropdown-menu-item ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => {
                      setViewMode('list');
                      setShowViewDropdown(false);
                    }}
                  >
                    紧凑列表
                  </div>
                  <div 
                    className={`dropdown-menu-item ${viewMode === 'card' ? 'active' : ''}`}
                    onClick={() => {
                      setViewMode('card');
                      setShowViewDropdown(false);
                    }}
                  >
                    详细卡片
                  </div>
                  <div 
                    className={`dropdown-menu-item ${viewMode === 'gallery' ? 'active' : ''}`}
                    onClick={() => {
                      setViewMode('gallery');
                      setShowViewDropdown(false);
                    }}
                  >
                    图库视图
                  </div>
                </div>
              )}
            </div>
            
            <button 
              className="add-btn"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              +
            </button>
          </div>
        </div>

        {/* Hidden file input for image upload */}
        <input
          type="file"
          id="fileUpload"
          style={{ display: 'none' }}
          onChange={handleFileUpload}
          accept="image/*"
        />

        {/* Add Menu Dropdown */}
        {isDropdownOpen && (
          <div className="add-menu-dropdown">
            <div className="menu-item" onClick={handleAddUrl}>
              <span className="menu-icon">🌐</span>
              添加网址
            </div>
            <div className="menu-item" onClick={handleAddQuickNote}>
              <span className="menu-icon">📝</span>
              添加速记
            </div>
            <div className="menu-item" onClick={() => document.getElementById('fileUpload')?.click()}>
              <span className="menu-icon">🖼️</span>
              上传图片/文件
            </div>
          </div>
        )}
        


        {/* Edit Info Modal */}
        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal-content edit-modal">
              <div className="modal-header">
                <h3>编辑信息</h3>
                <div className="modal-actions">
                  <button className="modal-icon-btn">🗑️</button>
                  <button className="modal-icon-btn">⭐</button>
                </div>
              </div>
              <div className="modal-body">
                {/* URL Input */}
                {editingBookmark.type === 'webpage' && (
                  <div className="form-group">
                    <input
                      type="text"
                      className="url-input"
                      placeholder="输入网址"
                      value={editingBookmark.url || ''}
                      onChange={(e) => setEditingBookmark({...editingBookmark, url: e.target.value})}
                      onKeyPress={(e) => e.key === 'Enter' && saveBookmark()}
                      autoFocus
                    />
                  </div>
                )}
          
          {/* Image Detailed View */}
          {showImageDetailedView && selectedImage && (
            <div className="image-detailed-view" onClick={() => setShowImageDetailedView(false)}>
              <div className="image-window" onClick={(e) => e.stopPropagation()}>
                <div className="image-window-header">
                  <button 
                    className="image-close-btn"
                    onClick={() => setShowImageDetailedView(false)}
                  >
                    ×
                  </button>
                  
                  <h3 className="image-window-title">
                    {selectedImage.title || '图片预览'}
                  </h3>
                  
                  <div className="image-window-actions">
                    <button 
                      className="image-action-btn download-btn"
                      onClick={downloadImage}
                    >
                      💾 下载
                    </button>
                    
                    <button 
                      className="image-action-btn"
                      onClick={() => setShowImageReadingModeDropdown(!showImageReadingModeDropdown)}
                    >
                      阅读模式 ▼
                    </button>
                    
                    <button 
                      className="image-action-btn"
                      onClick={() => setShowImageCollectionDropdown(!showImageCollectionDropdown)}
                    >
                      收藏夹 ▼
                    </button>
                    
                    <button 
                      className="image-action-btn"
                      onClick={() => setShowImageMenuDropdown(!showImageMenuDropdown)}
                    >
                      更多 ▼
                    </button>
                  </div>
                </div>
                
                {/* Collection Dropdown */}
                {showImageCollectionDropdown && (
                  <div className="image-collection-dropdown">
                    <div className="dropdown-section">
                      <div className="dropdown-title">选择收藏夹</div>
                      <div className="dropdown-grid">
                        {collections.map((collection) => (
                          <button 
                            key={collection.name}
                            className={`dropdown-btn ${selectedImage.category === collection.name ? 'selected' : ''}`}
                            onClick={() => {
                              // 添加到收藏夹的逻辑
                              const updatedBookmarks = bookmarks.map(bookmark => 
                                bookmark.id === selectedImage.id
                                  ? { ...bookmark, category: collection.name }
                                  : bookmark
                              );
                              setBookmarks(updatedBookmarks);
                              setSelectedImage({ ...selectedImage, category: collection.name });
                              setShowImageCollectionDropdown(false);
                            }}
                          >
                            {collection.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="dropdown-section">
                      <button 
                        className="dropdown-btn create-new-collection"
                        onClick={() => {
                          setShowImageCollectionDropdown(false);
                          setShowCreateCollectionInput(true);
                          setEditingBookmark(selectedImage);
                          setShowEditModal(true);
                        }}
                      >
                        + 创建新收藏夹
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Reading Mode Dropdown */}
                {showImageReadingModeDropdown && (
                  <div className="image-reading-mode-dropdown">
                    <div className="dropdown-section">
                      <div className="dropdown-title">阅读模式</div>
                      <div className="dropdown-grid">
                        <button className="dropdown-btn">默认</button>
                        <button className="dropdown-btn">暗色背景</button>
                        <button className="dropdown-btn">白底黑字</button>
                        <button className="dropdown-btn">护眼模式</button>
                      </div>
                    </div>
                    <div className="dropdown-section">
                      <div className="dropdown-title">缩放</div>
                      <select className="dropdown-select">
                        <option>适应窗口</option>
                        <option>100%</option>
                        <option>150%</option>
                        <option>200%</option>
                        <option>原始大小</option>
                      </select>
                    </div>
                  </div>
                )}
                
                {/* More Menu Dropdown */}
                {showImageMenuDropdown && (
                  <div className="image-menu-dropdown">
                    <button className="dropdown-menu-item">编辑信息</button>
                    <button className="dropdown-menu-item">添加到收藏夹</button>
                    <button className="dropdown-menu-item">分享</button>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-menu-item danger">删除</button>
                  </div>
                )}
                
                <div className="image-content">
                  {selectedImage.imagePath && (
                    <img 
                      src={selectedImage.imagePath} 
                      alt={selectedImage.title || '图片'} 
                      className="image-display"
                    />
                  )}
                </div>
                
                <div className="image-window-footer">
                  <div className="image-description">
                    {selectedImage.description || '无描述信息'}
                  </div>
                </div>
              </div>
            </div>
          )}

                {/* Title Input */}
                <div className="form-group">
                  <input
                    type="text"
                    className="title-input"
                    placeholder="标题"
                    value={editingBookmark.title || ''}
                    onChange={(e) => setEditingBookmark({...editingBookmark, title: e.target.value})}
                  />
                </div>

                {/* Description or Content based on type */}
                {editingBookmark.type === 'note' ? (
                  <div className="form-group">
                    <textarea
                      className="content-input"
                      placeholder="输入笔记内容..."
                      value={editingBookmark.content || ''}
                      onChange={(e) => setEditingBookmark({...editingBookmark, content: e.target.value})}
                      rows={10}
                    />
                  </div>
                ) : (
                  <div className="form-group">
                    <textarea
                      className="description-input"
                      placeholder="添加描述..."
                      value={editingBookmark.description || ''}
                      onChange={(e) => setEditingBookmark({...editingBookmark, description: e.target.value})}
                      rows={4}
                    />
                  </div>
                )}

                {/* Cover Image Upload */}
                <div className="form-group">
                  <div className="cover-upload-container">
                    <button className="cover-upload-btn">
                      <span>📷</span>
                      添加封面
                    </button>
                  </div>
                </div>

                {/* Category Selection */}
                <div className="form-group">
                  <div 
                    className="category-selector"
                    onClick={() => {
                      setShowEditModal(false);
                      setTimeout(() => setShowMoveCollectionModal(true), 300);
                    }}
                  >
                    <span>{editingBookmark.category || '未分类'}</span>
                    <span className="category-type">{editingBookmark.type === 'webpage' ? 'Webpage' : editingBookmark.type}</span>
                  </div>
                </div>

                {/* Collection Selection */}
                <div className="form-group">
                  <div style={{ marginBottom: '8px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>添加到</div>
                  <div className="dropdown-wrapper">
                    <button 
                      className="category-selector" 
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCollectionDropdown(!showCollectionDropdown);
                      }}
                    >
                      <span>{quickNoteCollection}</span>
                      <span>{showCollectionDropdown ? '▲' : '▼'}</span>
                    </button>
                    
                    {showCollectionDropdown && (
                      <div className="dropdown-menu" style={{ width: '100%', maxHeight: '200px', overflowY: 'auto' }}>
                        {collections.map((collection) => (
                          <div 
                            key={collection.name}
                            className={`collection-item-modal ${quickNoteCollection === collection.name ? 'selected' : ''}`}
                            onClick={() => {
                              setQuickNoteCollection(collection.name);
                              setShowCollectionDropdown(false);
                            }}
                          >
                            <span>{collection.name}</span>
                            <span className="collection-count">{collection.count}</span>
                          </div>
                        ))}
                        
                        <div 
                          className="collection-item-modal create-collection"
                          onClick={() => {
                            setShowCreateCollectionInput(true);
                            setShowCollectionDropdown(false);
                          }}
                        >
                          <span>创建新收藏夹</span>
                        </div>
                        
                        {/* Create New Collection Input */}
                        {showCreateCollectionInput && (
                          <div className="create-collection-input-container">
                            <input
                              type="text"
                              className="create-collection-input"
                              placeholder="输入收藏夹名称"
                              value={newCollectionName}
                              onChange={(e) => setNewCollectionName(e.target.value)}
                              autoFocus
                            />
                            <div className="create-collection-actions">
                              <button 
                                className="cancel-btn-small"
                                onClick={() => {
                                  setShowCreateCollectionInput(false);
                                  setNewCollectionName('');
                                }}
                              >
                                取消
                              </button>
                              <button 
                                className="create-btn"
                                onClick={() => {
                                  if (newCollectionName.trim()) {
                                    // Check if collection already exists
                                    if (!collections.find(c => c.name === newCollectionName.trim())) {
                                      // Add new collection
                                      collections.push({ name: newCollectionName.trim(), count: 0 });
                                      setQuickNoteCollection(newCollectionName.trim());
                                    }
                                  }
                                  setShowCreateCollectionInput(false);
                                  setNewCollectionName('');
                                }}
                                disabled={!newCollectionName.trim()}
                              >
                                创建
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Collection Selection */}
                <div className="form-group">
                  <div style={{ marginBottom: '8px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>添加到</div>
                </div>
                
                {/* Tags */}
                <div className="form-group">
                  <div style={{ marginBottom: '8px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>标签</div>
                  <div className="tags-container">
                    {editingBookmark.tags?.map((tag, index) => (
                      <div key={index} className="tag-item">
                        {tag}
                        <button 
                          className="tag-remove-btn"
                          onClick={() => removeTag(tag)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    
                    <div className={`tag-input-container ${showTagSuggestions ? 'active' : ''}`}>
                      <input
                        type="text"
                        className="tag-input"
                        placeholder="添加标签"
                        value={tagInput}
                        onChange={handleTagInput}
                        onKeyPress={handleTagKeyPress}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowTagSuggestions(true);
                        }}
                      />
                       
                      {/* Tag Suggestions */}
                      {showTagSuggestions && (
                        <div className="tag-suggestions">
                          {/* Recently Used Tags */}
                          {recentTags.filter(tag => 
                            tag.toLowerCase().includes(tagInput.toLowerCase())
                          ).length > 0 && (
                            <div className="tag-section">
                              <div className="tag-section-title">近期使用</div>
                              {recentTags.filter(tag => 
                                tag.toLowerCase().includes(tagInput.toLowerCase())
                              ).map((tag) => (
                                <div 
                                  key={tag}
                                  className="tag-suggestion-item"
                                  onClick={() => addTag(tag)}
                                >
                                  {tag}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* All Tags */}
                          {filteredTagSuggestions.length > 0 && (
                            <div className="tag-section">
                              <div className="tag-section-title">所有标签</div>
                              {filteredTagSuggestions.map((tag) => (
                                <div 
                                  key={tag}
                                  className="tag-suggestion-item"
                                  onClick={() => addTag(tag)}
                                >
                                  {tag}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* New Tag Creation - Always at the bottom */}
                          {tagInput.trim() && (
                            <div 
                              className="tag-suggestion-item new-tag"
                              onClick={() => addTag(tagInput)}
                            >
                              创建 "{tagInput}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="cancel-btn"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingBookmark({});
                    setSelectedBookmarkId(null);
                  }}
                  disabled={isSaving}
                >
                  取消
                </button>
                <button 
                  className="save-btn"
                  onClick={saveBookmark}
                  disabled={isSaving || (!editingBookmark.url && editingBookmark.type === 'webpage') || !editingBookmark.title?.trim()}
                >
                  {isSaving ? '保存中...' : '保存'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Move Collection Modal */}
        {showMoveCollectionModal && (
          <div className="modal-overlay">
            <div className="modal-content move-collection-modal">
              <div className="modal-header">
                <button 
                  className="back-btn"
                  onClick={() => {
                    setShowMoveCollectionModal(false);
                    if (editingBookmark) {
                      setTimeout(() => setShowEditModal(true), 300);
                    }
                  }}
                >
                  ←
                </button>
                <h3>移动收藏夹</h3>
              </div>
              <div className="modal-body">
                <div className="collection-search-container">
                  <input
                    type="text"
                    className="collection-search-input"
                    placeholder="搜索收藏夹"
                    value={collectionSearch}
                    onChange={(e) => setCollectionSearch(e.target.value)}
                  />
                </div>
                <div className="collections-list">
                  <div className="collection-group">
                    <div className="collection-group-title">笔记分类</div>
                    {collections
                      .filter(collection => 
                        collection.name.toLowerCase().includes(collectionSearch.toLowerCase())
                      )
                      .map((collection) => (
                      <div 
                        key={collection.name}
                        className={`collection-item-modal ${editingBookmark?.category === collection.name ? 'selected' : ''}`}
                        onClick={() => selectCollection(collection.name)}
                      >
                        <span className="collection-name">{collection.name}</span>
                        <span className="collection-count">{collection.count}</span>
                      </div>
                    ))}
                    <div 
                      className={`collection-item-modal ${editingBookmark?.category === '未分类' ? 'selected' : ''}`}
                      onClick={() => selectCollection('未分类')}
                    >
                      <span className="collection-name">未分类</span>
                      <span className="collection-count">{categories.find(c => c.name === '未分类')?.count || 0}</span>
                    </div>
                    
                    {/* Create new collection button */}
                    {!showCreateCollectionInput ? (
                      <div 
                        className="collection-item-modal create-collection"
                        onClick={() => setShowCreateCollectionInput(true)}
                      >
                        <span className="collection-name">+ 创建新收藏夹</span>
                      </div>
                    ) : (
                      <div className="create-collection-input-container">
                        <input
                          type="text"
                          className="create-collection-input"
                          placeholder="输入收藏夹名称"
                          value={newCollectionName}
                          onChange={(e) => setNewCollectionName(e.target.value)}
                          onKeyDown={handleCreateCollectionInput}
                          autoFocus
                        />
                        <div className="create-collection-actions">
                          <button className="create-btn" onClick={createNewCollection} disabled={!newCollectionName.trim()}>
                            创建
                          </button>
                          <button className="cancel-btn-small" onClick={() => {
                            setShowCreateCollectionInput(false);
                            setNewCollectionName('');
                          }}>
                            取消
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Context Menu */}
        {showContextMenu && (
          <div 
            className="context-menu"
            style={{
              position: 'fixed',
              left: contextMenuPosition.x,
              top: contextMenuPosition.y
            }}
          >
            <div className="context-menu-item">在新标签页阅读</div>
            <div className="context-menu-item">复制链接</div>
            <div className="context-menu-item">复制标题</div>
            <div className="context-menu-item">复制内容</div>
            <div className="context-menu-item">设置标签</div>
            <div className="context-menu-item">添加笔记</div>
            <div className="context-menu-item" onClick={moveToCollection}>移动</div>
            <div className="context-menu-item">重命名</div>
            <div className="context-menu-item" onClick={editBookmark}>编辑信息</div>
            <div className="context-menu-item">归档</div>
            <div className="context-menu-item delete-item">删除</div>
          </div>
        )}

        {/* Save Notification */}
        {showSaveNotification && (
          <div className="save-notification">
            <span className="notification-icon">✅</span>
            <span className="notification-text">已保存</span>
          </div>
        )}

        {/* Upload Progress Notifications */}
        {Object.keys(uploadProgress).map(fileName => {
          const progress = uploadProgress[fileName];
          return (
            <div key={fileName} className="upload-notification">
              <span className="upload-text">
                {progress.completed ? '保存成功' : '上传中'}: {fileName}
              </span>
              {!progress.completed && (
                <div className="upload-progress-bar">
                  <div className="upload-progress"></div>
                </div>
              )}
              <button 
                className="upload-cancel-btn"
                onClick={() => {
                  setUploadProgress(prev => {
                    const newProgress = { ...prev };
                    delete newProgress[fileName];
                    return newProgress;
                  });
                }}
              >
                取消
              </button>
            </div>
          );
        })}

        {/* Note Detailed View */}
        {selectedNote && (
          <div className="note-detailed-view">
            <div className="note-window">
              <div className="note-window-header">
                <button 
                  className="note-close-btn"
                  onClick={() => setSelectedNote(null)}
                >
                  ×
                </button>
                <div className="note-window-title">笔记</div>
                <div className="note-window-actions">
                  <button className="note-action-btn primary">编辑</button>
                  <button 
                    className="note-action-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowReadingModeDropdown(!showReadingModeDropdown);
                    }}
                  >
                    A
                    {showReadingModeDropdown && (
                      <div className="reading-mode-dropdown">
                        <div className="dropdown-section">
                          <div className="dropdown-title">字号</div>
                          <div className="dropdown-grid">
                            <button className="dropdown-btn">A-</button>
                            <button className="dropdown-btn">A+</button>
                          </div>
                        </div>
                        <div className="dropdown-section">
                          <div className="dropdown-title">行高</div>
                          <div className="dropdown-grid">
                            <button className="dropdown-btn">1.2x</button>
                            <button className="dropdown-btn">1.5x</button>
                          </div>
                        </div>
                        <div className="dropdown-section">
                          <div className="dropdown-title">主题</div>
                          <select className="dropdown-select">
                            <option>跟随系统主题</option>
                            <option>明亮</option>
                            <option>暗黑</option>
                          </select>
                        </div>
                        <div className="dropdown-section">
                          <div className="dropdown-title">字体</div>
                          <select className="dropdown-select">
                            <option>系统字体</option>
                            <option>宋体</option>
                            <option>黑体</option>
                            <option>Arial</option>
                            <option>Verdena</option>
                            <option>Times</option>
                          </select>
                        </div>
                        <div className="dropdown-section">
                          <button className="dropdown-btn primary">应用字体设置</button>
                        </div>
                      </div>
                    )}
                  </button>
                  <button 
                    className="note-action-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenuDropdown(!showMenuDropdown);
                    }}
                  >
                    •••
                    {showMenuDropdown && (
                      <div className="menu-dropdown">
                        <button className="dropdown-menu-item">
                          自定义动作
                        </button>
                        <button className="dropdown-menu-item">
                          分享阅读
                        </button>
                        <button 
                          className="dropdown-menu-item"
                          onClick={() => handleMenuDropdownItemClick('copy-link')}
                        >
                          复制链接
                        </button>
                        <button 
                          className="dropdown-menu-item"
                          onClick={() => handleMenuDropdownItemClick('export')}
                        >
                          导出内容
                        </button>
                        <div className="dropdown-divider"></div>
                        <button className="dropdown-menu-item">
                          标记
                        </button>
                        <button className="dropdown-menu-item">
                          星标
                        </button>
                        <button className="dropdown-menu-item">
                          移动
                        </button>
                        <button className="dropdown-menu-item">
                          编辑信息
                        </button>
                        <div className="dropdown-divider"></div>
                        <button className="dropdown-menu-item">
                          归档
                        </button>
                        <button className="dropdown-menu-item danger">
                          删除
                        </button>
                      </div>
                    )}
                  </button>
                </div>
              </div>
              <div className="note-content">
                <div className="note-content-container">
                  {selectedNote.content}
                </div>
              </div>
              <div className="note-window-footer">
                <div className="note-footer-left">
                  <button className="note-footer-btn">添加标签...</button>
                </div>
                <div className="note-footer-right">
                  <button className="note-footer-btn">
                    📁 {selectedNote.category}的收藏夹
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Quick Note Modal */}
        {showQuickNoteModal && (
          <div className="modal-overlay">
            <div className="modal-content quick-note-modal">
              <div className="modal-header">
                <h3>速记笔记{quickNoteNumber}</h3>
              </div>
              <div className="modal-body">
                <textarea
                  className="quick-note-input"
                  placeholder="输入速记内容..."
                  value={quickNoteContent}
                  onChange={(e) => setQuickNoteContent(e.target.value)}
                  rows={7}
                  autoFocus
                />
                
                {/* Collection Selection */}
                <div className="form-group">
                  <div style={{ marginBottom: '8px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>添加到</div>
                  <div className="collection-dropdown-wrapper">
                    <button 
                      className="category-selector"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCollectionDropdown(!showCollectionDropdown);
                      }}
                    >
                      <span>{quickNoteCollection}</span>
                      <span>{showCollectionDropdown ? '▲' : '▼'}</span>
                    </button>
                    
                    {showCollectionDropdown && (
                      <div className="dropdown-menu" style={{ width: '100%', maxHeight: '200px', overflowY: 'auto' }}>
                        {collections.map((collection) => (
                          <div 
                            key={collection.name}
                            className={`collection-item-modal ${quickNoteCollection === collection.name ? 'selected' : ''}`}
                            onClick={() => {
                              setQuickNoteCollection(collection.name);
                              setShowCollectionDropdown(false);
                            }}
                          >
                            <span>{collection.name}</span>
                            <span className="collection-count">{collection.count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Tags */}
                <div className="form-group">
                  <div style={{ marginBottom: '8px', color: '#888', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>标签</div>
                  <div className="tags-container">
                    {quickNoteTags.map((tag, index) => (
                      <div key={index} className="tag-item">
                        {tag}
                        <button 
                          className="tag-remove-btn"
                          onClick={() => setQuickNoteTags(quickNoteTags.filter(t => t !== tag))}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    
                    <div className={`tag-input-container ${showQuickNoteTagSuggestions ? 'active' : ''}`}>
                      <input
                        type="text"
                        className="tag-input"
                        placeholder="添加标签"
                        value={quickNoteTagInput}
                        onChange={handleQuickNoteTagInput}
                        onKeyPress={handleQuickNoteTagKeyPress}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowQuickNoteTagSuggestions(true);
                        }}
                      />
                        
                      {/* Tag Suggestions */}
                      {showQuickNoteTagSuggestions && (
                        <div className="tag-suggestions">
                          {/* Recently Used Tags */}
                          {quickNoteTagSuggestions.filter(tag => 
                            tag.toLowerCase().includes(quickNoteTagInput.toLowerCase())
                          ).length > 0 && (
                            <div className="tag-section">
                              <div className="tag-section-title">近期使用</div>
                              {quickNoteTagSuggestions.filter(tag => 
                                tag.toLowerCase().includes(quickNoteTagInput.toLowerCase())
                              ).map((tag) => (
                                <div 
                                  key={tag}
                                  className="tag-suggestion-item"
                                  onClick={() => addQuickNoteTag(tag)}
                                >
                                  {tag}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* All Other Tags */}
                          {allTags.filter(tag => 
                            tag.toLowerCase().includes(quickNoteTagInput.toLowerCase()) &&
                            !quickNoteTagSuggestions.includes(tag) &&
                            !quickNoteTags.includes(tag)
                          ).length > 0 && (
                            <div className="tag-section">
                              <div className="tag-section-title">所有标签</div>
                              {allTags.filter(tag => 
                                tag.toLowerCase().includes(quickNoteTagInput.toLowerCase()) &&
                                !quickNoteTagSuggestions.includes(tag) &&
                                !quickNoteTags.includes(tag)
                              ).map((tag) => (
                                <div 
                                  key={tag}
                                  className="tag-suggestion-item"
                                  onClick={() => addQuickNoteTag(tag)}
                                >
                                  {tag}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* New Tag Creation - Always at the bottom */}
                          {quickNoteTagInput.trim() && (
                            <div 
                              className="tag-suggestion-item new-tag"
                              onClick={() => addQuickNoteTag(quickNoteTagInput)}
                            >
                              创建 "{quickNoteTagInput}"
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  className="cancel-btn"
                  onClick={() => setShowQuickNoteModal(false)}
                  disabled={isSaving}
                >
                  取消
                </button>
                <button 
                  className="save-btn"
                  onClick={saveQuickNote}
                  disabled={isSaving || !quickNoteContent.trim()}
                >
                  {isSaving ? '保存中...' : '完成'}
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* 过滤和排序书签 */}
        {(() => {
          // 过滤书签
          let filteredBookmarks = bookmarks;
          if (selectedCategory !== '所有' && selectedCategory !== '今日' && selectedCategory !== '星标' && selectedCategory !== '未分类') {
            filteredBookmarks = filteredBookmarks.filter(bookmark => bookmark.category === selectedCategory);
          } else if (selectedCategory === '今日') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            filteredBookmarks = filteredBookmarks.filter(bookmark => new Date(bookmark.timestamp) >= today);
          } else if (selectedCategory === '星标') {
            filteredBookmarks = filteredBookmarks.filter(bookmark => bookmark.isStarred);
          } else if (selectedCategory === '未分类') {
            filteredBookmarks = filteredBookmarks.filter(bookmark => bookmark.category === '未分类');
          }
          
          // 按类型筛选
          if (selectedFilterType) {
            filteredBookmarks = filteredBookmarks.filter(bookmark => bookmark.type === selectedFilterType);
          }
          
          // 排序书签
          switch (sortOrder) {
            case 'newest':
              filteredBookmarks = [...filteredBookmarks].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
              break;
            case 'oldest':
              filteredBookmarks = [...filteredBookmarks].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
              break;
            case 'title_asc':
              filteredBookmarks = [...filteredBookmarks].sort((a, b) => a.title.localeCompare(b.title));
              break;
            case 'title_desc':
              filteredBookmarks = [...filteredBookmarks].sort((a, b) => b.title.localeCompare(a.title));
              break;
          }
          
          // The bookmark filtering and sorting logic has been applied
          // Note: Top status bar count display has been removed as it's not currently implemented
          
          return (
            <>
              {/* Content List */}
              <div className={`content-list ${viewMode === 'list' ? 'compact' : viewMode === 'gallery' ? 'gallery' : ''}`}>
                {filteredBookmarks.length > 0 ? (
                  filteredBookmarks.map((bookmark) => (
                    <div 
                      key={bookmark.id} 
                      className="bookmark-item"
                      onContextMenu={(e) => handleRightClick(e, bookmark.id)}
                      onClick={() => {
                        if (bookmark.type === 'note') {
                          openNoteInDetailedView(bookmark);
                        } else if (bookmark.type === 'image') {
                          openImageInDetailedView(bookmark);
                        } else if (bookmark.url) {
                          openBookmark(bookmark.url);
                        }
                      }}
                    >
                      <div className="bookmark-header">
                        <span className={`bookmark-icon ${bookmark.type}`}>
                          {bookmark.type === 'webpage' ? '🌐' : bookmark.type === 'note' ? '📝' : '🖼️'}
                        </span>
                        <div className="bookmark-title-container">
                          <h4 className="bookmark-title">{bookmark.title}</h4>
                          {bookmark.type === 'note' && bookmark.content && (
                            <p className="bookmark-content-preview">{bookmark.content.substring(0, 100)}{bookmark.content.length > 100 ? '...' : ''}</p>
                          )}
                          {bookmark.type === 'image' && (
                            <div className="bookmark-content">
                              <div className="image-container">
                                {bookmark.imagePath ? (
                                  <img 
                                    src={bookmark.imagePath} 
                                    alt={bookmark.title} 
                                    className="bookmark-image"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22200%22%20height%3D%22150%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20150%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E%23holder_18aae97a2c2%20text%20%7B%20fill%3Argba(200%2C200%2C200%2C.5)%3Bfont-weight%3Anormal%3Bfont-family%3AHelvetica%2C%20monospace%3Bfont-size%3A10pt%20%7D%20%3C%2Fstyle%3E%3C%2Fdefs%3E%3Cg%20id%3D%22holder_18aae97a2c2%22%3E%3Crect%20width%3D%22200%22%20height%3D%22150%22%20fill%3D%22%23ECEFF1%22%3E%3C%2Frect%3E%3Cg%3E%3Ctext%20x%3D%2274%22%20y%3D%2282%22%3E图片无法显示%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E';
                                    }}
                                  />
                                ) : (
                                  <div className="image-placeholder">
                                    <span className="image-icon">📷</span>
                                    <span className="image-filename">{bookmark.title}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        <button 
                          className={`star-btn ${bookmark.isStarred ? 'starred' : ''}`}
                          onClick={() => toggleStar(bookmark.id)}
                        >
                          ★
                        </button>
                      </div>
                      <div className="bookmark-meta">
                        <span className="bookmark-time">
                          {formatTimeDifference(bookmark.timestamp)}
                        </span>
                        <span className="bookmark-type">
                          {bookmark.type === 'webpage' ? '网页' : bookmark.type === 'note' ? '笔记' : '图片'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>没有找到相关内容</p>
                  </div>
                )}
              </div>
            </>
          );
        })()}
      </main>
    </div>
  )
}

export default App
