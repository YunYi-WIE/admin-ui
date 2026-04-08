<template>
  <el-container class="app-wrapper">
    <el-aside :width="asideWidth" class="sidebar-container">
      <div class="logo-box" :class="{ collapsed: isCollapse }">
        <img v-if="sidebarLogoUrl" :src="sidebarLogoUrl" alt="" class="logo-mark logo-img-mark" @error="onSidebarLogoError" />
        <div v-else class="logo-mark">Z</div>
        <div v-show="!isCollapse" class="logo-text-wrap">
          <span class="logo-title">{{ sidebarSiteName }}</span>
          <span class="logo-sub">运营后台</span>
        </div>
      </div>

      <el-scrollbar class="menu-scroll">
        <el-menu
          :default-active="route.path"
          :collapse="isCollapse"
          :collapse-transition="false"
          router
          class="el-menu-vertical"
          background-color="transparent"
          text-color="var(--admin-menu-text)"
          active-text-color="var(--admin-accent)"
        >
          <el-menu-item index="/dashboard">
            <el-icon><Odometer /></el-icon>
            <span>工作台</span>
          </el-menu-item>

          <div class="menu-group-label" v-show="!isCollapse">三角洲账号</div>
          <el-menu-item v-if="can(2)" index="/audit">
            <el-icon><CircleCheck /></el-icon>
            <span>发布审核</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/goods">
            <el-icon><Goods /></el-icon>
            <span>账号库</span>
          </el-menu-item>

          <div class="menu-group-label" v-show="!isCollapse">订单中心</div>
          <el-menu-item v-if="can(3)" index="/order">
            <el-icon><List /></el-icon>
            <span>订单列表</span>
          </el-menu-item>
          <el-menu-item v-if="can(3)" index="/dispute">
            <el-icon><Warning /></el-icon>
            <span>纠纷仲裁</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/boost-order">
            <el-icon><List /></el-icon>
            <span>代肝订单</span>
          </el-menu-item>

          <div class="menu-group-label" v-show="!isCollapse">用户与资金</div>
          <el-menu-item v-if="can(3)" index="/user">
            <el-icon><Wallet /></el-icon>
            <span>余额操作</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/finance">
            <el-icon><Money /></el-icon>
            <span>提现审核</span>
          </el-menu-item>

          <div class="menu-group-label" v-show="!isCollapse">基础数据</div>
          <el-menu-item v-if="can(3)" index="/category">
            <el-icon><Menu /></el-icon>
            <span>游戏分类</span>
          </el-menu-item>
          <el-menu-item v-if="can(3)" index="/skin">
            <el-icon><Brush /></el-icon>
            <span>皮肤字典</span>
          </el-menu-item>

          <div class="menu-group-label" v-show="!isCollapse">系统与内容</div>
          <el-menu-item v-if="can(2)" index="/message">
            <el-icon><Bell /></el-icon>
            <span>系统通知</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/operate">
            <el-icon><Picture /></el-icon>
            <span>运营扩展</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/site-branding">
            <el-icon><Shop /></el-icon>
            <span>站点品牌</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/platform-pricing">
            <el-icon><Setting /></el-icon>
            <span>平台收费</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/lease-settlement">
            <el-icon><Histogram /></el-icon>
            <span>结算档位</span>
          </el-menu-item>
          <el-menu-item v-if="can(2)" index="/rent-valuation">
            <el-icon><Money /></el-icon>
            <span>租价估值</span>
          </el-menu-item>
          <el-menu-item v-if="can(3)" index="/operation-log">
            <el-icon><Document /></el-icon>
            <span>操作足迹</span>
          </el-menu-item>
          <el-menu-item v-if="can(4)" index="/admin-user">
            <el-icon><UserFilled /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <el-container class="main-container">
      <el-header class="header">
        <div class="header-left">
          <el-button text class="collapse-btn" @click="isCollapse = !isCollapse" :aria-expanded="!isCollapse">
            <el-icon :size="20"><Fold /></el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="(item, i) in breadcrumbs" :key="i">{{ item }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <span class="env-tag" v-if="isDev">开发环境</span>
          <span class="admin-name">管理员</span>
          <el-button type="primary" link @click="handleLogout">退出</el-button>
        </div>
      </el-header>

      <el-main class="app-main">
        <router-view v-slot="{ Component }">
          <transition name="fade-transform" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  Odometer,
  CircleCheck,
  Goods,
  List,
  Warning,
  Wallet,
  Money,
  Menu,
  Brush,
  Bell,
  Picture,
  Document,
  UserFilled,
  Fold,
  Shop,
  Setting,
  Histogram
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/store/auth'
import { getAdminSiteBranding } from '@/api/modules/siteBranding.js'

const route = useRoute()
const authStore = useAuthStore()
const isCollapse = ref(false)
const isDev = import.meta.env.DEV
const sidebarSiteName = ref('ZuHao')
const sidebarLogoUrl = ref('')

function onSidebarLogoError() {
  sidebarLogoUrl.value = ''
}

onMounted(async () => {
  try {
    const data = await getAdminSiteBranding()
    if (data?.siteName) sidebarSiteName.value = data.siteName
    if (data?.logoUrl) sidebarLogoUrl.value = data.logoUrl
  } catch {
    /* 保持默认 */
  }
})

const can = (minRoleLevel) => Number(authStore.maxRoleLevel || 0) >= Number(minRoleLevel || 0)

const asideWidth = computed(() => (isCollapse.value ? '72px' : '248px'))

const breadcrumbs = computed(() => {
  const b = route.meta?.breadcrumb
  if (Array.isArray(b) && b.length) return b
  return route.meta?.title ? [route.meta.title] : []
})

const handleLogout = () => {
  authStore.logout()
}
</script>

<style scoped>
.app-wrapper {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: var(--admin-bg);
}

.sidebar-container {
  background: linear-gradient(180deg, #0c1222 0%, #111827 100%);
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.12);
  z-index: 1001;
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
}

.logo-box {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 16px;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}
.logo-box.collapsed {
  justify-content: center;
  padding: 0;
}
.logo-img-mark {
  object-fit: cover;
  padding: 0;
  font-size: 0;
  background: #fff;
}
.logo-mark {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--admin-accent) 0%, #6366f1 100%);
  color: #fff;
  font-weight: 800;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.logo-text-wrap {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}
.logo-title {
  color: #f8fafc;
  font-weight: 700;
  font-size: 16px;
}
.logo-sub {
  color: #94a3b8;
  font-size: 11px;
  margin-top: 2px;
}

.menu-scroll {
  flex: 1;
  padding: 8px 0 16px;
}
.menu-scroll :deep(.el-scrollbar__view) {
  padding: 0 10px;
}

.menu-group-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
  padding: 16px 12px 8px;
  font-weight: 600;
}

.el-menu-vertical {
  border-right: none;
}
.el-menu-vertical:not(.el-menu--collapse) {
  width: 228px;
}
.el-menu-vertical :deep(.el-menu-item) {
  border-radius: 8px;
  margin-bottom: 2px;
  height: 42px;
}
.el-menu-vertical :deep(.el-menu-item.is-active) {
  background: rgba(59, 130, 246, 0.15) !important;
  font-weight: 600;
}

.main-container {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.header {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid var(--admin-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.collapse-btn {
  color: var(--admin-text-secondary);
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: var(--admin-text);
}
.env-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  background: #fef3c7;
  color: #b45309;
}
.admin-name {
  color: var(--admin-text-secondary);
}

.app-main {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-transform-enter-from,
.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
