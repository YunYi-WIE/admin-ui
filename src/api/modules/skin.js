import request from '../index.js'

/**
 * 查询皮肤列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.skinType 皮肤类型
 * @param {number} params.status 状态
 * @param {string} params.keyword 关键词
 * @returns {Promise}
 */
export const getSkinList = (params) => {
  return request.get('/admin/skin/list', { params })
}

/**
 * 新增皮肤（后台）
 * @param {Object} data 皮肤数据
 * @param {string} data.skinName 皮肤名称
 * @param {number} data.skinType 皮肤类型：1-特殊刀皮，2-人物红皮，3-武器皮肤，4-人物金皮
 * @param {number} data.status 状态：1-上架，2-下架
 * @returns {Promise}
 */
export const addSkin = (data) => {
  return request.post('/admin/skin', data)
}

/**
 * 修改皮肤（后台）
 * @param {number} id 皮肤ID
 * @param {Object} data 皮肤数据
 * @returns {Promise}
 */
export const updateSkin = (id, data) => {
  return request.put(`/admin/skin/${id}`, data)
}

/**
 * 查询皮肤详情（后台）
 * @param {number} id 皮肤ID
 * @returns {Promise}
 */
export const getSkinDetail = (id) => {
  return request.get(`/admin/skin/${id}`)
}

/**
 * 删除皮肤（后台）
 * @param {number} id 皮肤ID
 * @returns {Promise}
 */
export const deleteSkin = (id) => {
  return request.delete(`/admin/skin/${id}`)
}

// C端接口
/**
 * 查询皮肤分组列表（C端）
 */
export const getSkinGroup = () => {
  return request.get('/api/skin/group')
}