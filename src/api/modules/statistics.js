import request from '../index.js'

/**
 * 查询统计概览（后台）
 * @returns {Promise}
 */
export const getStatisticsOverview = () => {
  return request.get('/admin/statistics/overview')
}