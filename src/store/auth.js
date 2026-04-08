import { defineStore } from 'pinia'
import { adminLogin, adminLogout } from '@/api/modules/auth'
import { getAdminMe } from '@/api/modules/profile'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: null
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    maxRoleLevel: (state) => Number(state.userInfo?.maxRoleLevel || 0),
    isSuperAdmin: (state) => Number(state.userInfo?.maxRoleLevel || 0) >= 4
  },
  actions: {
    async login(loginData) {
      try {
        const data = await adminLogin(loginData)
        // 开发环境日志
        if (import.meta.env.DEV) {
          console.log('Login response data:', data)
        }
        // 假设返回的data中包含token，支持多种可能的token字段名
        const token = data.token || data.accessToken || data.tokenValue || data.access_token
        if (token) {
          this.token = token
          localStorage.setItem('token', token)
          await this.fetchUserInfo().catch(() => {})
          // 开发环境日志：显示保存的token
          if (import.meta.env.DEV) {
            console.log('Token saved to localStorage:', token)
          }
          // 可以继续获取用户信息
          // await this.fetchUserInfo()
          return { success: true }
        } else {
          // 开发环境日志：显示完整响应数据以便调试
          if (import.meta.env.DEV) {
            console.log('Login response (no token found):', data)
            console.log('Available fields:', Object.keys(data))
          }
          throw new Error('登录失败，未收到token')
        }
      } catch (error) {
        console.error('登录失败:', error)
        return { success: false, error }
      }
    },
    async logout() {
      try {
        await adminLogout()
      } catch (error) {
        console.error('退出登录失败:', error)
      } finally {
        this.token = ''
        this.userInfo = null
        localStorage.removeItem('token')
        // 跳转到登录页
        window.location.href = '/login'
      }
    },
    async fetchUserInfo() {
      if (!this.token) {
        this.userInfo = null
        return
      }
      const data = await getAdminMe()
      this.userInfo = data || null
    }
  }
})