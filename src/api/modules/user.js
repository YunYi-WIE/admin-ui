import request from '../index.js'

/**
 * 扣减用户余额（后台）
 * @param {number|string} id 用户ID
 * @param {Object} data
 * @param {number} data.amount 操作金额
 */
export const deductUserBalance = (id, data) => {
  return request.post(`/admin/user/${id}/balance/deduct`, data)
}

/**
 * 充值用户余额（后台）
 * @param {number|string} id 用户ID
 * @param {Object} data
 * @param {number} data.amount 操作金额
 */
export const rechargeUserBalance = (id, data) => {
  return request.post(`/admin/user/${id}/balance/recharge`, data)
}

// —— C 端接口（若需联调前台可保留）——

export const getUserInfo = () => {
  return request.get('/api/user/info')
}

export const updateUserInfo = (data) => {
  return request.post('/api/user/info/update', data)
}

export const getRealInfo = () => {
  return request.get('/api/user/real-info')
}

export const addRealInfo = (data) => {
  return request.post('/api/user/real-info', data)
}

export const updateRealInfo = (id, data) => {
  return request.put(`/api/user/real-info/${id}`, data)
}

export const deleteRealInfo = (id) => {
  return request.delete(`/api/user/real-info/${id}`)
}

export const activateWallet = (id, data) => {
  return request.post(`/api/user/real-info/${id}/activate-wallet`, data)
}
