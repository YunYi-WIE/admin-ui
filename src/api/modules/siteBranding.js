import request from '../index.js'

export const getAdminSiteBranding = () => request.get('/admin/site/branding')

export const putAdminSiteBranding = (data) => request.put('/admin/site/branding', data)
