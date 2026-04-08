import request from '../index.js'

export const getBoostOrderPage = (params) => {
  return request.get('/admin/boost-order/page', { params })
}
