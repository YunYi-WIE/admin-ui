import request from '../index.js'

export const getRentValuationConfig = () => request.get('/admin/rent-valuation/config')

export const putRentValuationTiers = (data) => request.put('/admin/rent-valuation/tiers', data)

export const putRentValuationLandlordFloor = (landlordMinRatePer10m) =>
  request.put('/admin/rent-valuation/landlord-floor', { landlordMinRatePer10m })
