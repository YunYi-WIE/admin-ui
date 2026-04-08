import request from '../index.js'

export const getAdminPlatformPricing = () => request.get('/admin/platform/pricing')

export const putAdminPlatformPricing = (data) => request.put('/admin/platform/pricing', data)
