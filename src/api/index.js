import axios from 'axios'
import { ElMessage } from 'element-plus'

// 创建axios实例
const instance = axios.create({
  // 生产环境默认同域，由 Nginx 反代 /admin 和 /api 到后端；避免落到 localhost 导致跨域预检 OPTIONS 触发 405
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true // 允许携带cookie
})

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    if (token) {
      // 根据后端返回的token格式决定如何设置Authorization头
      // 如果token看起来是UUID格式（不包含Bearer等前缀），直接作为Authorization头的值（sa-token常见格式）
      // 否则假设已经是完整的token字符串
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) {
        // UUID格式的token，直接作为Authorization头的值
        config.headers.Authorization = token
      } else if (token.startsWith('Bearer ') || token.startsWith('Basic ')) {
        // 已经是完整的认证头
        config.headers.Authorization = token
      } else {
        // 其他情况，默认不加Bearer前缀
        config.headers.Authorization = token
      }
      config.headers.satoken = token

      // 开发环境日志：显示请求头设置
      if (import.meta.env.DEV) {
        console.log('Request interceptor - URL:', config.url)
        console.log('Request interceptor - Token:', token)
        console.log('Request interceptor - Authorization header:', config.headers.Authorization)
      }
    } else if (import.meta.env.DEV) {
      console.log('Request interceptor - No token found for URL:', config.url)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    // 根据后端返回的格式处理
    const res = response.data

    // 开发环境日志，便于调试
    if (import.meta.env.DEV) {
      console.log('API Response:', response.config.url, res)
    }

    // 如果返回的数据直接包含token，直接返回（兼容简单结构）
    if (res.token || res.accessToken) {
      return res
    }

    // 如果返回ok字段为true，视为成功
    if (res.ok === true) {
      return res.data || res
    }

    // 如果返回消息是"ok"，即使code非0也视为成功（兼容某些后端）
    if (res.msg === 'ok') {
      return res.data || res
    }

    // 处理标准响应格式 {code, msg, data}
    if (res.code !== undefined) {
      // 开发环境日志：显示code和msg
      if (import.meta.env.DEV) {
        console.log('Response interceptor - URL:', response.config.url)
        console.log('Response interceptor - Code:', res.code)
        console.log('Response interceptor - Msg:', res.msg)
        console.log('Response interceptor - Data:', res.data)
      }

      // 成功code: 0 或 200
      if (res.code === 0 || res.code === 200) {
        return res.data || res
      } else {
        ElMessage.error(res.msg || '请求失败')
        return Promise.reject(new Error(res.msg || 'Error'))
      }
    }

    // 如果没有code字段，直接返回整个响应
    return res
  },
  (error) => {
    // HTTP状态码错误
    if (error.response) {
      switch (error.response.status) {
        case 401:
          ElMessage.error('未授权，请重新登录')
          // 清除无效token
          localStorage.removeItem('token')
          // 跳转到登录页
          window.location.href = '/login'
          break
        case 403: {
          const d403 = error.response?.data
          ElMessage.error((d403 && (d403.msg || d403.message)) || '拒绝访问')
          break
        }
        case 404:
          ElMessage.error('请求资源不存在')
          break
        case 500: {
          const data = error.response?.data
          const m =
            (data && (data.msg || data.message)) ||
            (typeof data === 'string' ? data : null) ||
            error.message
          ElMessage.error(m || '服务器内部错误')
          break
        }
        default: {
          const data = error.response?.data
          const m =
            (data && (data.msg || data.message)) ||
            (typeof data === 'string' ? data : null) ||
            error.message ||
            `请求错误: ${error.response.status}`
          ElMessage.error(m)
          break
        }
      }
    } else if (error.request) {
      ElMessage.error('网络异常，请检查网络连接')
    } else {
      ElMessage.error('请求配置错误')
    }
    return Promise.reject(error)
  }
)

export default instance