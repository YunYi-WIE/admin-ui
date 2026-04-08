import request from '@/api'

export const getAdminMe = () => request.get('/admin/profile/me')

