import request from '../index.js'

export const getLeaseSettlementTiers = () => request.get('/admin/lease-settlement/tiers')

export const putLeaseSettlementTiers = (data) => request.put('/admin/lease-settlement/tiers', data)
