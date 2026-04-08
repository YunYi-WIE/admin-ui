import request from '@/api'

export const getAdminUserPage = (params) => request.get('/admin/user-manage/page', { params })

export const createAdminUser = (data) =>
  request.post('/admin/user-manage', data, {
    headers: { 'Content-Type': 'application/json' },
  })

export const updateAdminUserRoles = (id, data) =>
  request.put(`/admin/user-manage/${id}/roles`, data, {
    headers: { 'Content-Type': 'application/json' },
  })

