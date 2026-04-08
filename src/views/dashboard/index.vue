<template>
  <div class="dashboard">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />

    <el-row :gutter="16" class="stat-row">
      <el-col v-for="card in summaryCards" :key="card.key" :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <div class="stat-card__icon" :class="card.tone">
            <el-icon :size="22"><component :is="card.icon" /></el-icon>
          </div>
          <div class="stat-card__body">
            <div class="stat-card__label">{{ card.label }}</div>
            <div class="stat-card__value">{{ card.display }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="shortcut-row">
      <el-col :span="24">
        <el-card shadow="never" class="shortcut-card">
          <template #header>
            <span class="card-head">按业务模块进入</span>
            <span class="card-head-sub">与 OpenAPI 后台分组一致</span>
          </template>
          <div class="shortcut-grid">
            <router-link
              v-for="item in shortcuts"
              :key="item.path"
              :to="item.path"
              class="shortcut-item"
            >
              <el-icon class="shortcut-item__icon"><component :is="item.icon" /></el-icon>
              <div class="shortcut-item__title">{{ item.title }}</div>
              <div class="shortcut-item__desc">{{ item.desc }}</div>
            </router-link>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-alert
      v-if="apiBase"
      :title="`当前 API 基址：${apiBase}`"
      type="info"
      show-icon
      :closable="false"
      class="api-alert"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePageMeta } from '@/composables/usePageMeta'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { getStatisticsOverview } from '@/api/modules/statistics'
import {
  TrendCharts,
  Clock,
  User,
  Coin,
  CircleCheck,
  Goods,
  List,
  Warning,
  Wallet,
  Money,
  Menu,
  Brush,
  Bell
} from '@element-plus/icons-vue'

const pageMeta = usePageMeta()

const overview = ref({})

const summaryCards = computed(() => {
  const d = overview.value || {}
  const pick = (...keys) => {
    for (const k of keys) {
      if (d[k] !== undefined && d[k] !== null) return d[k]
    }
    return null
  }
  const v = (val, fallback = '—') =>
    val === null || val === undefined ? fallback : typeof val === 'number' ? formatNumber(val) : String(val)

  return [
    {
      key: 'orders',
      label: '订单相关',
      display: v(pick('todayOrders', 'todayOrderCount', 'orderCountToday', 'todayOrderNum')),
      icon: TrendCharts,
      tone: 'tone-blue'
    },
    {
      key: 'audit',
      label: '待审账号',
      display: v(pick('pendingAudits', 'pendingAccountCount', 'auditPending', 'pendingReviewAccountCount')),
      icon: Clock,
      tone: 'tone-amber'
    },
    {
      key: 'users',
      label: '用户规模',
      display: v(pick('totalUsers', 'userTotalCount', 'users', 'totalUserCount')),
      icon: User,
      tone: 'tone-violet'
    },
    {
      key: 'revenue',
      label: '流水 / 收入',
      display:
        pick('todayRevenue', 'todayAmount', 'revenueToday', 'todayTotalTurnover') != null
          ? `￥${formatCurrency(Number(pick('todayRevenue', 'todayAmount', 'revenueToday', 'todayTotalTurnover')))}`
          : '—',
      icon: Coin,
      tone: 'tone-emerald'
    }
  ]
})

const shortcuts = [
  { path: '/audit', title: '发布审核', desc: 'sjz-account 审核', icon: CircleCheck },
  { path: '/goods', title: '账号库', desc: '分页 / 下架 / 禁用', icon: Goods },
  { path: '/order', title: '订单', desc: 'order/list', icon: List },
  { path: '/dispute', title: '仲裁', desc: 'order/arbitrate', icon: Warning },
  { path: '/user', title: '余额', desc: 'user/balance', icon: Wallet },
  { path: '/finance', title: '提现', desc: 'withdraw/page', icon: Money },
  { path: '/category', title: '分类', desc: 'category', icon: Menu },
  { path: '/skin', title: '皮肤', desc: 'skin', icon: Brush },
  { path: '/message', title: '通知', desc: 'system-notice', icon: Bell }
]

const apiBase = computed(() => import.meta.env.VITE_API_BASE_URL || 'http://localhost:26080（默认）')

onMounted(async () => {
  try {
    const data = await getStatisticsOverview()
    overview.value = data && typeof data === 'object' ? data : {}
  } catch {
    overview.value = {}
  }
})

function formatNumber(num) {
  return Number(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function formatCurrency(num) {
  if (Number.isNaN(num)) return '0.00'
  return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
</script>

<style scoped>
.dashboard {
  max-width: 1400px;
}

.stat-row {
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border: 1px solid var(--admin-border);
  border-radius: 12px;
  margin-bottom: 16px;
  transition: box-shadow 0.2s;
}
.stat-card:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.stat-card__icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.tone-blue {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}
.tone-amber {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}
.tone-violet {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}
.tone-emerald {
  background: linear-gradient(135deg, #10b981, #059669);
}

.stat-card__label {
  font-size: 13px;
  color: var(--admin-text-secondary);
}
.stat-card__value {
  font-size: 22px;
  font-weight: 700;
  color: var(--admin-text);
  margin-top: 4px;
}

.shortcut-card {
  margin-bottom: 16px;
}
.card-head {
  font-weight: 600;
  color: var(--admin-text);
}
.card-head-sub {
  margin-left: 12px;
  font-size: 12px;
  font-weight: normal;
  color: var(--admin-text-muted);
}

.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.shortcut-item {
  display: block;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid var(--admin-border);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s, background 0.2s;
}
.shortcut-item:hover {
  border-color: var(--admin-accent);
  background: rgba(59, 130, 246, 0.04);
}
.shortcut-item__icon {
  font-size: 22px;
  color: var(--admin-accent);
  margin-bottom: 8px;
}
.shortcut-item__title {
  font-weight: 600;
  font-size: 15px;
  color: var(--admin-text);
}
.shortcut-item__desc {
  font-size: 12px;
  color: var(--admin-text-muted);
  margin-top: 4px;
}

.api-alert {
  border-radius: 10px;
}
</style>
