import request from '../index.js'

/**
 * 查询轮播图列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.current 当前页码
 * @param {number} params.size 每页数量
 * @param {number} params.status 状态：0-隐藏，1-显示
 * @returns {Promise}
 */
export const getBannerList = (params) => {
  return request.get('/admin/operate/banner/page', { params })
}

/**
 * 新增轮播图（后台）
 * @param {Object} data 轮播图数据
 * @param {string} data.title 标题
 * @param {string} data.imageUrl 图片URL
 * @param {string} data.link 跳转链接
 * @param {number} data.sort 排序权重
 * @param {number} data.status 状态：0-隐藏，1-显示
 * @returns {Promise}
 */
export const addBanner = (data) => {
  return request.post('/admin/operate/banner', data)
}

/**
 * 修改轮播图（后台）
 * @param {number} id 轮播图ID
 * @param {Object} data 轮播图数据
 * @returns {Promise}
 */
export const updateBanner = (id, data) => {
  return request.put(`/admin/operate/banner/${id}`, data)
}

/**
 * 删除轮播图（后台）
 * @param {number} id 轮播图ID
 * @returns {Promise}
 */
export const deleteBanner = (id) => {
  return request.delete(`/admin/operate/banner/${id}`)
}

/**
 * 查询金刚区入口列表（后台）
 */
export const getNavList = (params) => {
  return request.get('/admin/operate/nav/page', { params })
}

export const addNav = (data) => {
  return request.post('/admin/operate/nav', data)
}

export const updateNav = (id, data) => {
  return request.put(`/admin/operate/nav/${id}`, data)
}

export const deleteNav = (id) => {
  return request.delete(`/admin/operate/nav/${id}`)
}

/**
 * 查询代肝服务列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.current 当前页码
 * @param {number} params.size 每页数量
 * @param {number} params.status 状态：0-下架，1-上架
 * @returns {Promise}
 */
export const getBoostServiceList = (params) => {
  return request.get('/admin/operate/boost/page', { params })
}

/**
 * 新增代肝服务（后台）
 * @param {Object} data 代肝服务数据
 * @param {string} data.title 服务标题
 * @param {string} data.description 服务描述
 * @param {number} data.price 价格
 * @param {number} data.commission 打手分佣比例（%）
 * @param {number} data.status 状态：0-下架，1-上架
 * @returns {Promise}
 */
export const addBoostService = (data) => {
  return request.post('/admin/operate/boost', data)
}

/**
 * 修改代肝服务（后台）
 * @param {number} id 代肝服务ID
 * @param {Object} data 代肝服务数据
 * @returns {Promise}
 */
export const updateBoostService = (id, data) => {
  return request.put(`/admin/operate/boost/${id}`, data)
}

/**
 * 上下架代肝服务（后台）
 * @param {number} id 代肝服务ID
 * @param {Object} data 状态参数
 * @param {number} data.status 目标状态：0-下架，1-上架
 * @returns {Promise}
 */
export const updateBoostServiceStatus = (id, data) => {
  return request.post(`/admin/operate/boost/${id}/status`, data)
}

export const deleteBoostService = (id) => {
  return request.delete(`/admin/operate/boost/${id}`)
}

/** 首页租号/出租教程 */
export const getTutorialList = () => request.get('/admin/operate/tutorial/list')

export const saveTutorial = (code, data) => request.put(`/admin/operate/tutorial/${code}`, data)

/** 首页排序 Tab（后台） */
export const getHomeSortPage = (params) => request.get('/admin/operate/home-sort/page', { params })

export const addHomeSort = (data) => request.post('/admin/operate/home-sort', data)

export const updateHomeSort = (id, data) => request.put(`/admin/operate/home-sort/${id}`, data)

export const deleteHomeSort = (id) => request.delete(`/admin/operate/home-sort/${id}`)