import request from '../index.js'

/**
 * 后台手机号密码登录
 * @param {Object} data 登录参数
 * @param {string} data.phone 手机号
 * @param {string} data.password 密码
 * @returns {Promise} 返回登录结果
 */
export const adminLogin = (data) => {
  return request.post('/admin/auth/login/password', data)
}

/**
 * 后台退出登录
 * @returns {Promise}
 */
export const adminLogout = () => {
  return request.post('/admin/auth/logout')
}

// 以下为C端接口，如需可用
/**
 * 手机号密码登录（C端）
 */
export const login = (data) => {
  return request.post('/api/auth/login/password', data)
}

/**
 * 用户退出登录（C端）
 */
export const logout = () => {
  return request.post('/api/auth/logout')
}

/**
 * 手机号注册（C端）
 */
export const register = (data) => {
  return request.post('/api/auth/register/phone', data)
}

/**
 * 发送短信验证码（C端）
 * @param {string} phone 手机号
 */
export const sendSmsCode = (phone) => {
  return request.get('/api/auth/sms-code', { params: { phone } })
}