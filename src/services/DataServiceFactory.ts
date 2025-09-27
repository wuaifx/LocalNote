// 数据服务工厂 - 用于根据环境提供合适的数据服务实现

import type { DataService } from './DataService';
import { JsonDataService } from './JsonDataService';
import { ApiDataService } from './ApiDataService';
import environment from '../config/environment';

class DataServiceFactory {
  /**
   * 创建数据服务实例
   * @param useApiService 是否强制使用API服务
   * @param apiBaseUrl 可选的自定义API基础URL
   * @returns DataService实例
   */
  static createDataService(
    useApiService: boolean | null = null,
    apiBaseUrl: string | null = null
  ): DataService {
    // 确定是否使用API服务
    // 如果未指定，根据环境自动决定
    const shouldUseApiService = useApiService ?? (
      // 生产环境默认使用API服务
      environment.environment === 'production' ||
      // 测试环境默认使用API服务
      environment.environment === 'staging'
    );

    if (shouldUseApiService) {
      // 创建API数据服务实例
      return new ApiDataService(
        apiBaseUrl || environment.apiBaseUrl
      );
    } else {
      // 创建本地JSON数据服务实例
      return new JsonDataService();
    }
  }

  /**
   * 切换数据服务实现
   * 用于在开发过程中或调试时切换不同的数据服务
   * @param useApiService 是否使用API服务
   * @param apiBaseUrl 可选的自定义API基础URL
   * @returns DataService实例
   */
  static switchDataService(
    useApiService: boolean,
    apiBaseUrl: string | null = null
  ): DataService {
    return this.createDataService(useApiService, apiBaseUrl);
  }

  /**
   * 获取当前环境的默认数据服务
   * @returns DataService实例
   */
  static getDefaultDataService(): DataService {
    return this.createDataService();
  }

  /**
   * 创建前端数据服务实例
   * 一期项目专用，默认使用JSON数据服务
   * 为二期前后端分离预留扩展空间
   * @returns DataService实例
   */
  static createFrontendDataService(): DataService {
    // 一期固定使用JSON数据服务
    // 二期可以根据环境配置切换到API服务
    return new JsonDataService();
  }
}

export { DataServiceFactory };