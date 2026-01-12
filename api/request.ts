import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

interface RequestConfig extends AxiosRequestConfig {
  retryCount?: number;
}

interface ErrorResponse {
  response?: {
    status: number;
  };
  request?: any;
  message?: string;
}

// 创建 axios 请求实例
const request = axios.create({
  baseURL: "",
  timeout: 30000, // 默认超时时间 30s
  headers: {
    "Content-Type": "application/json",
  },
});

// 请求重试配置
const retryConfig = {
  maxRetries: 3, // 最大重试次数
  retryDelay: 1000, // 重试延迟时间(ms)
  retryableStatusCodes: [408, 429, 500, 502, 503, 504], // 可重试的状态码
};

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么
    // 例如: 添加 token
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 处理响应数据
    return response.data;
  },
  async (error) => {
    const config = error.config as RequestConfig;
    const response = error.response;

    // 如果没有配置重试或已达到最大重试次数，直接抛出错误
    if (!config || !config.retryCount) {
      config.retryCount = 0;
    }

    if (config.retryCount >= retryConfig.maxRetries) {
      return Promise.reject(error);
    }

    // 判断是否需要重试
    const shouldRetry =
      !response || retryConfig.retryableStatusCodes.includes(response.status);

    if (shouldRetry) {
      config.retryCount += 1;

      // 延迟重试
      await new Promise((resolve) =>
        setTimeout(resolve, retryConfig.retryDelay)
      );

      // 重新发起请求
      return request(config);
    }

    handleRequestError(error as ErrorResponse);

    return Promise.reject(error);
  }
);

// 错误处理函数
function handleRequestError(error: ErrorResponse): void {
  if (axios.isCancel(error)) {
    console.log("请求被取消");
    return;
  }

  if (error.response) {
    // 服务器返回错误状态码
    const status = error.response.status;
    switch (status) {
      case 401:
        // 处理未授权
        console.error("未授权，请重新登录");
        break;
      case 403:
        console.error("拒绝访问");
        break;
      case 404:
        console.error("请求的资源不存在");
        break;
      case 500:
        console.error("服务器错误");
        break;
      default:
        console.error(`请求失败: ${status}`);
    }
  } else if (error.request) {
    // 请求已发出但未收到响应
    console.error("网络错误，请检查网络连接");
  } else {
    // 请求配置出错
    console.error("请求配置错误:", error.message);
  }
}

export default request;
