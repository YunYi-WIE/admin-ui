import request from '../index.js'

/**
 * 发布系统通知（后台）
 * @param {Object} data 通知数据
 * @param {string} data.title 通知标题
 * @param {string} data.content 通知内容
 * @returns {Promise}
 */
export const publishSystemNotice = (data) => {
  return request.post('/admin/system-notice', data)
}

/**
 * 查询通知列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.current 页码
 * @param {number} params.size 每页数量
 * @param {string} params.keyword 关键词，支持标题模糊查询
 * @returns {Promise}
 */
export const getSystemNoticeList = (params) => {
  return request.get('/admin/system-notice/page', { params })
}

// C端接口
/**
 * 查询通知列表（C端）
 */
export const getSystemNoticeListC = (params) => {
  return request.get('/api/system-notice/page', { params })
}

/**
 * 查询通知详情（C端）
 */
export const getSystemNoticeDetailC = (id) => {
  return request.get(`/api/system-notice/${id}`)
}