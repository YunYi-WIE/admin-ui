import request from '../index.js'

/**
 * 查询分类列表（后台）
 * @returns {Promise}
 */
export const getCategoryList = () => {
  return request.get('/admin/category/list')
}

/**
 * 新增分类（后台）
 * @param {Object} data 分类数据
 * @param {string} data.name 游戏名称
 * @param {number} data.sortOrder 排序权重
 * @param {number} data.status 状态: 0-隐藏, 1-显示
 * @returns {Promise}
 */
export const addCategory = (data) => {
  return request.post('/admin/category', data)
}

/**
 * 修改分类（后台）
 * @param {number} id 分类ID
 * @param {Object} data 分类数据
 * @returns {Promise}
 */
export const updateCategory = (id, data) => {
  return request.put(`/admin/category/${id}`, data)
}

/**
 * 查询分类详情（后台）
 * @param {number} id 分类ID
 * @returns {Promise}
 */
export const getCategoryDetail = (id) => {
  return request.get(`/admin/category/${id}`)
}

/**
 * 删除分类（后台）
 * @param {number} id 分类ID
 * @returns {Promise}
 */
export const deleteCategory = (id) => {
  return request.delete(`/admin/category/${id}`)
}

// C端接口
/**
 * 查询游戏分类列表（C端）
 */
export const getCategoryListC = () => {
  return request.get('/api/category/list')
}