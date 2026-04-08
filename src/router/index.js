import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { ElMessage } from 'element-plus'

/**
 * 路由与 OpenAPI「后台」模块对齐：
 * auth、order、sjz-account、withdraw、statistics、system-notice、user(balance)、category、skin
 */
const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/login/index.vue'),
    meta: { requiresAuth: false, title: '登录' }
  },
  {
    path: '/',
    component: () => import('../layout/index.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/dashboard/index.vue'),
        meta: {
          title: '工作台',
          description: '总览关键指标并快速进入各后台能力（数据来自统计接口，字段名随后端返回自适应）。',
          breadcrumb: ['工作台', '数据概览'],
          apiRef: 'GET /admin/statistics/overview',
          minRoleLevel: 2
        }
      },
      {
        path: 'audit',
        name: 'Audit',
        component: () => import('../views/audit/index.vue'),
        meta: {
          title: '发布审核',
          description: '审核用户提交的三角洲上架账号：通过后将对外展示，驳回需填写原因。',
          breadcrumb: ['三角洲账号', '发布审核'],
          apiRef: 'POST /admin/sjz-account/{id}/approve | reject',
          minRoleLevel: 2
        }
      },
      {
        path: 'goods',
        name: 'Goods',
        component: () => import('../views/goods/index.vue'),
        meta: {
          title: '账号库管理',
          description: '分页查询全站账号，支持下架、禁用；可将已上架账号标为首页「精选」（featured_flag）；官方号可走「新增自营」接口。',
          breadcrumb: ['三角洲账号', '账号库管理'],
          apiRef: 'GET /admin/sjz-account/page · PATCH {id}/featured · unpublish · disable · POST official',
          minRoleLevel: 2
        }
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('../views/order/index.vue'),
        meta: {
          title: '订单列表',
          description: '按订单号、买卖双方、状态与时间范围筛选订单，并查看详情与纠纷状态。',
          breadcrumb: ['订单中心', '订单列表'],
          apiRef: 'GET /admin/order/list · detail/{id} · {id}/dispute',
          minRoleLevel: 3
        }
      },
      {
        path: 'dispute',
        name: 'Dispute',
        component: () => import('../views/dispute/index.vue'),
        meta: {
          title: '纠纷仲裁',
          description: '对纠纷订单执行平台仲裁：配置结果类型、买卖双方资金分配与备注。',
          breadcrumb: ['订单中心', '纠纷仲裁'],
          apiRef: 'POST /admin/order/{id}/arbitrate',
          minRoleLevel: 3
        }
      },
      {
        path: 'boost-order',
        name: 'BoostOrder',
        component: () => import('../views/boost-order/index.vue'),
        meta: {
          title: '代肝订单',
          description: '查看用户代肝下单及支付信息，客服可按联系方式主动联系用户。',
          breadcrumb: ['订单中心', '代肝订单'],
          apiRef: 'GET /admin/boost-order/page',
          minRoleLevel: 2
        }
      },
      {
        path: 'user',
        name: 'User',
        component: () => import('../views/user/index.vue'),
        meta: {
          title: '余额操作',
          description: '当前后台文档仅提供按用户 ID 的余额充值与扣减；无用户分页列表时请从其它系统获取 ID。',
          breadcrumb: ['用户与资金', '余额充值 / 扣减'],
          apiRef: 'POST /admin/user/{id}/balance/recharge | deduct',
          minRoleLevel: 3
        }
      },
      {
        path: 'finance',
        name: 'Finance',
        component: () => import('../views/finance/index.vue'),
        meta: {
          title: '提现审核',
          description: '处理用户提现：待审核单可同意打款或拒绝（需填写 rejectReason）。',
          breadcrumb: ['用户与资金', '提现审核'],
          apiRef: 'GET /admin/withdraw/page · approve · reject',
          minRoleLevel: 2
        }
      },
      {
        path: 'category',
        name: 'Category',
        component: () => import('../views/category/index.vue'),
        meta: {
          title: '游戏分类',
          description: '维护租号大厅游戏分类：名称、排序权重（越大越靠前）、显隐状态。',
          breadcrumb: ['基础数据', '游戏分类'],
          apiRef: '/admin/category CRUD + GET list',
          minRoleLevel: 3
        }
      },
      {
        path: 'skin',
        name: 'Skin',
        component: () => import('../views/skin/index.vue'),
        meta: {
          title: '皮肤字典',
          description: '维护皮肤名称、类型（特殊刀皮/人物红皮/武器皮肤等）与上下架状态，供账号发布时引用。',
          breadcrumb: ['基础数据', '皮肤管理'],
          apiRef: '/admin/skin CRUD + GET list',
          minRoleLevel: 3
        }
      },
      {
        path: 'message',
        name: 'Message',
        component: () => import('../views/message/index.vue'),
        meta: {
          title: '系统通知',
          description: '向全站用户发布通知（标题 + 正文），并分页查看已发布记录。',
          breadcrumb: ['系统与内容', '系统通知'],
          apiRef: 'POST /admin/system-notice · GET /page',
          minRoleLevel: 2
        }
      },
      {
        path: 'operate',
        name: 'Operate',
        component: () => import('../views/operate/index.vue'),
        meta: {
          title: '运营扩展',
          description: '轮播 Banner、代肝服务列表（只读）；增删改需后端与图床就绪后放开按钮。',
          breadcrumb: ['系统与内容', '运营扩展'],
          apiRef: 'GET /admin/operate/banner/page · /home-sort/page · /tutorial/list · PUT /tutorial/{code}',
          minRoleLevel: 2
        }
      },
      {
        path: 'site-branding',
        name: 'SiteBranding',
        component: () => import('../views/site-branding/index.vue'),
        meta: {
          title: '站点品牌',
          description: '配置 C 端网站名称与 Logo 图片 URL。',
          breadcrumb: ['系统与内容', '站点品牌'],
          apiRef: 'GET /admin/site/branding · PUT /admin/site/branding',
          minRoleLevel: 2
        }
      },
      {
        path: 'platform-pricing',
        name: 'PlatformPricing',
        component: () => import('../views/platform-pricing/index.vue'),
        meta: {
          title: '平台收费',
          description: '上架费、展示期、上架门槛、租押建议、结算费率下限、订单支付超时。',
          breadcrumb: ['系统与内容', '平台收费'],
          apiRef: 'GET /admin/platform/pricing · PUT /admin/platform/pricing',
          minRoleLevel: 2
        }
      },
      {
        path: 'lease-settlement',
        name: 'LeaseSettlement',
        component: () => import('../views/lease-settlement/index.vue'),
        meta: {
          title: '结算档位',
          description: '按累计租赁时长分档的租赁方/出租方费率与平台补贴（元/天）。',
          breadcrumb: ['系统与内容', '结算档位'],
          apiRef: 'GET /admin/lease-settlement/tiers · PUT /admin/lease-settlement/tiers',
          minRoleLevel: 2
        }
      },
      {
        path: 'rent-valuation',
        name: 'RentValuation',
        component: () => import('../views/rent-valuation/index.vue'),
        meta: {
          title: '租价估值',
          description: '哈弗币分档每10M单价、出租方每10M最低价（图片规则）。',
          breadcrumb: ['系统与内容', '租价估值'],
          apiRef: 'GET /admin/rent-valuation/config · PUT tiers · PUT landlord-floor',
          minRoleLevel: 2
        }
      },
      {
        path: 'operation-log',
        name: 'OperationLog',
        component: () => import('../views/operation-log/index.vue'),
        meta: {
          title: '操作足迹',
          description: '查看后台用户操作记录（审计日志）。',
          breadcrumb: ['系统与内容', '操作足迹'],
          apiRef: 'GET /admin/operation-log/page',
          minRoleLevel: 3
        }
      },
      {
        path: 'admin-user',
        name: 'AdminUser',
        component: () => import('../views/admin-user/index.vue'),
        meta: {
          title: '用户管理',
          description: '仅超级管理员可用：新增后台账号、修改角色。',
          breadcrumb: ['系统与内容', '用户管理'],
          apiRef: 'GET /admin/user-manage/page · POST /admin/user-manage · PUT /admin/user-manage/{id}/roles',
          minRoleLevel: 4
        }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const isAuthenticated = authStore.isLoggedIn

  if (to.path === '/login') {
    if (isAuthenticated) next('/dashboard')
    else next()
    return
  }
  if (!isAuthenticated) {
    next('/login')
    return
  }

  if (!authStore.userInfo) {
    await authStore.fetchUserInfo().catch(() => {})
  }

  const need = Number(to.meta?.minRoleLevel || 0)
  const have = Number(authStore.maxRoleLevel || 0)
  if (need && have && have < need) {
    ElMessage.error('权限不足，无法访问该功能模块')
    next('/dashboard')
    return
  }
  next()
})

router.afterEach((to) => {
  const title = to.meta?.title
  document.title = title ? `${title} · ZuHao 运营后台` : 'ZuHao 运营后台'
})

export default router
