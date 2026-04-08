import request from '../index.js'

/**
 * 查询订单列表（后台）
 * @param {Object} params 查询参数
 * @param {number} params.current 当前页码
 * @param {number} params.size 每页数量
 * @param {string} params.orderNo 订单号
 * @param {string} params.buyerMemberCode 买家用户编码
 * @param {string} params.sellerMemberCode 卖家用户编码
 * @param {string} params.buyerNickname 买家昵称
 * @param {string} params.sellerNickname 卖家昵称
 * @param {number} params.status 订单状态
 * @param {string} params.startTime 开始时间
 * @param {string} params.endTime 结束时间
 * @returns {Promise}
 */
export const getOrderList = (params) => {
  return request.get('/admin/order/list', { params })
}

/**
 * 查询订单详情（后台）
 * @param {number|string} id 订单ID
 * @returns {Promise}
 */
export const getOrderDetail = (id) => {
  return request.get(`/admin/order/detail/${id}`)
}

/**
 * 仲裁订单纠纷
 * @param {number|string} id 订单ID
 * @param {Object} data 仲裁参数
 * @param {number} data.arbitrationResultType 仲裁结果类型
 * @param {number} data.buyerRefundAmount 退款给买家金额
 * @param {number} data.sellerReleaseAmount 释放给卖家金额
 * @param {string} data.remark 平台处理备注
 * @returns {Promise}
 */
export const arbitrateOrder = (id, data) => {
  return request.post(`/admin/order/${id}/arbitrate`, data)
}

/**
 * 查询订单纠纷详情（后台）
 * @param {number|string} id 订单ID
 * @returns {Promise}
 */
export const getOrderDispute = (id) => {
  return request.get(`/admin/order/${id}/dispute`)
}

// C端接口（如需可用）
/**
 * 查询我的订单列表（C端）
 */
export const getMyOrderList = (params) => {
  return request.get('/api/order/list', { params })
}

/**
 * 创建订单（C端）
 */
export const createOrder = (data) => {
  return request.post('/api/order/create', data)
}

/**
 * 支付订单（C端）
 */
export const payOrder = (id) => {
  return request.post(`/api/order/pay/${id}`)
}

/**
 * 取消订单（C端）
 */
export const cancelOrder = (id) => {
  return request.post(`/api/order/cancel/${id}`)
}

/**
 * 完成订单（C端）
 */
export const finishOrder = (id) => {
  return request.post(`/api/order/finish/${id}`)
}

/**
 * 发起订单投诉（C端）
 */
export const createOrderDispute = (id, data) => {
  return request.post(`/api/order/${id}/dispute`, data)
}

/**
 * 查询订单最新投诉（C端）
 */
export const getOrderDisputeC = (id) => {
  return request.get(`/api/order/${id}/dispute`)
}