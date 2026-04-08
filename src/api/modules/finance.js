import request from '../index.js'

/**
 * 查询提现列表（后台）
 * @param {Object} params
 * @param {number} [params.current] 页码
 * @param {number} [params.size] 每页数量
 * @param {number} [params.status] 提现状态: 0-待审核, 1-已同意, 2-已拒绝
 * @param {string} [params.keyword] 关键词，支持实名或银行卡号模糊查询
 */
export const getWithdrawList = (params) => {
  return request.get('/admin/withdraw/page', { params })
}

/**
 * 查询提现详情（后台）
 * @param {number|string} id 提现记录ID
 */
export const getWithdrawDetail = (id) => {
  return request.get(`/admin/withdraw/${id}`)
}

/**
 * 同意提现申请（后台）
 * @param {number|string} id 提现记录ID
 */
export const approveWithdraw = (id) => {
  return request.post(`/admin/withdraw/${id}/approve`)
}

/**
 * 拒绝提现申请（后台）
 * @param {number|string} id 提现记录ID
 * @param {Object} data
 * @param {string} data.rejectReason 拒绝原因
 */
export const rejectWithdraw = (id, data) => {
  return request.post(`/admin/withdraw/${id}/reject`, data)
}
