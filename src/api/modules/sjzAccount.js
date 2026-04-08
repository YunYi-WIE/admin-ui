import request from '../index.js'

/**
 * 查询账号列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.current 当前页码
 * @param {number} params.size 每页数量
 * @param {number} params.status 账号状态
 * @param {string} params.keyword 关键词，支持账号编号模糊查询
 * @returns {Promise}
 */
export const getAccountList = (params) => {
  return request.get('/admin/sjz-account/page', { params })
}

/**
 * 查询账号详情（后台）
 * @param {number} id 账号ID
 * @returns {Promise}
 */
export const getAccountDetail = (id) => {
  return request.get(`/admin/sjz-account/${id}`)
}

/**
 * 审核通过账号
 * @param {number} id 账号ID
 * @returns {Promise}
 */
export const approveAccount = (id) => {
  return request.post(`/admin/sjz-account/${id}/approve`)
}

/**
 * 禁用账号
 * @param {number} id 账号ID
 * @returns {Promise}
 */
export const disableAccount = (id) => {
  return request.post(`/admin/sjz-account/${id}/disable`)
}

/**
 * 审核拒绝账号
 * @param {number} id 账号ID
 * @param {Object} data 拒绝参数
 * @param {string} data.reason 审核不通过原因
 * @returns {Promise}
 */
export const rejectAccount = (id, data) => {
  return request.post(`/admin/sjz-account/${id}/reject`, data)
}

/**
 * 下架账号
 * @param {number} id 账号ID
 * @returns {Promise}
 */
export const unpublishAccount = (id) => {
  return request.post(`/admin/sjz-account/${id}/unpublish`)
}

export const publishAccount = (id) => {
  return request.post(`/admin/sjz-account/${id}/publish`)
}

export const batchUnpublishAccounts = (ids) => {
  return request.post('/admin/sjz-account/batch-unpublish', { ids })
}

/**
 * 设置账号首页精选（0 否，1 是）
 * @param {number} id 数据库主键 id
 * @param {0|1} featuredFlag
 */
export const setAccountFeatured = (id, featuredFlag) => {
  return request.patch(`/admin/sjz-account/${id}/featured`, { featuredFlag })
}

/**
 * 新增官方自营账号
 * @param {Object} data 账号数据
 * @returns {Promise}
 */
export const addOfficialAccount = (data) => {
  return request.post('/admin/sjz-account/official', data)
}

// C端接口
/**
 * 查询三角洲账号列表（C端）
 */
export const getAccountListC = (params) => {
  return request.get('/api/sjz-account/list', { params })
}

/**
 * 查询三角洲账号详情（C端）
 */
export const getAccountDetailC = (id) => {
  return request.get(`/api/sjz-account/detail/${id}`)
}

/**
 * 新增三角洲账号（C端）
 */
export const addAccountC = (data) => {
  return request.post('/api/sjz-account', data)
}

/**
 * 修改三角洲账号（C端）
 */
export const updateAccountC = (id, data) => {
  return request.put(`/api/sjz-account/${id}`, data)
}

/**
 * 删除三角洲账号（C端）
 */
export const deleteAccountC = (id) => {
  return request.delete(`/api/sjz-account/${id}`)
}

/**
 * 发布三角洲账号（C端）
 */
export const publishAccountC = (id, body = { agreeListingRules: true }) => {
  return request.post(`/api/sjz-account/${id}/publish`, body)
}

/**
 * 下架三角洲账号（C端）
 */
export const unpublishAccountC = (id) => {
  return request.post(`/api/sjz-account/${id}/unpublish`)
}