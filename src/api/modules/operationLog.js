import request from '@/api'

export const getOperationLogPage = (params) => request.get('/admin/operation-log/page', { params })

