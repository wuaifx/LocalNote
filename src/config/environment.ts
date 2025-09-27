// 环境配置文件 - 用于前后端分离部署架构

// 定义环境类型
type EnvironmentType = 'development' | 'staging' | 'production';

// 获取当前环境
const getCurrentEnvironment = (): EnvironmentType => {
  const env = process.env.NODE_ENV || 'development';
  return ['development', 'staging', 'production'].includes(env) 
    ? env as EnvironmentType 
    : 'development';
};

// 基础配置
const baseConfig = {
  // 应用名称
  appName: 'LocalNote',
  // 应用版本
  appVersion: '1.0.0',
  // 开发环境配置
  development: {
    // API基础URL - 开发环境使用本地后端服务
    apiBaseUrl: 'http://localhost:3001/api',
    // 是否启用调试模式
    debugMode: true,
    // 代理配置 - 用于开发环境中的API代理
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    }
  },
  // 测试环境配置
  staging: {
    // API基础URL - 测试环境使用测试服务器后端
    apiBaseUrl: 'https://api-staging.localnote.example.com/api',
    // 是否启用调试模式
    debugMode: true
  },
  // 生产环境配置
  production: {
    // API基础URL - 生产环境使用正式服务器后端
    apiBaseUrl: 'https://api.localnote.example.com/api',
    // 是否启用调试模式
    debugMode: false
  }
};

// 获取当前环境配置
const getEnvironmentConfig = () => {
  const env = getCurrentEnvironment();
  return {
    ...baseConfig,
    ...baseConfig[env],
    environment: env
  };
};

// 导出配置
const environment = getEnvironmentConfig();

export default environment;
export { getCurrentEnvironment, getEnvironmentConfig };