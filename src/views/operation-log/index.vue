<template>
  <div class="oplog-container">
    <AdminPageHeader
      title="操作足迹"
      description="用于客服快速了解：某位后台账号在什么时间做了什么操作，以及处理结果。"
    />

    <el-card shadow="never">
      <div class="filters">
        <el-input v-model="q.keyword" placeholder="关键字：路径/响应/请求体" clearable style="width: 260px" />
        <el-input v-model="q.userId" placeholder="用户ID" clearable style="width: 160px" />
        <el-date-picker
          v-model="range"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
        <el-button type="primary" :loading="loading" @click="load()">查询</el-button>
        <el-button :disabled="loading" @click="reset()">重置</el-button>
      </div>

      <el-table :data="list" v-loading="loading" border stripe empty-text="暂无记录">
        <el-table-column prop="id" label="ID" width="90" align="center" />
        <el-table-column prop="createTime" label="时间" width="180" />
        <el-table-column label="操作人" width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="op-user">
              <div class="op-user__name">{{ row.operatorName || '—' }}</div>
              <div class="op-user__sub">ID {{ row.userId ?? '—' }} · {{ row.roleName || row.roleCode || '—' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="operatorPhone" label="手机号" width="140" />
        <el-table-column label="做了什么" min-width="280" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="op-what">
              <div class="op-what__title">{{ explainAction(row) }}</div>
              <div class="op-what__sub">{{ row.uri || '—' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="costMs" label="耗时(ms)" width="110" align="center" />
        <el-table-column label="结果" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="row.success === 1 ? 'success' : 'danger'" size="small">
              {{ row.success === 1 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="respCode" label="返回码" width="90" align="center" />
        <el-table-column label="操作" width="110" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="open(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          background
          layout="total, prev, pager, next, sizes"
          :total="total"
          :page-size="q.size"
          :current-page="q.current"
          @update:current-page="(v) => (q.current = v, load())"
          @update:page-size="(v) => (q.size = v, q.current = 1, load())"
        />
      </div>
    </el-card>

    <el-drawer v-model="drawer" title="足迹详情" size="520px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="时间">{{ active.createTime || '—' }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ active.operatorName || '—' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ active.operatorPhone || '—' }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ active.roleName || active.roleCode || '—' }}</el-descriptions-item>
        <el-descriptions-item label="操作说明">{{ explainAction(active) }}</el-descriptions-item>
        <el-descriptions-item label="接口路径"><span class="mono">{{ active.uri || '—' }}</span></el-descriptions-item>
        <el-descriptions-item label="请求方式">{{ active.httpMethod || '—' }}</el-descriptions-item>
        <el-descriptions-item label="附加参数">{{ active.queryString || '—' }}</el-descriptions-item>
        <el-descriptions-item label="IP">{{ active.ip || '—' }}</el-descriptions-item>
        <el-descriptions-item label="UA">{{ active.userAgent || '—' }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ active.costMs ?? '—' }}</el-descriptions-item>
        <el-descriptions-item label="结果">{{ active.success === 1 ? '成功' : '失败' }}</el-descriptions-item>
        <el-descriptions-item label="respCode">{{ active.respCode ?? '—' }}</el-descriptions-item>
        <el-descriptions-item label="respMsg">{{ active.respMsg || '—' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider />
      <h4 class="sec-title">提交内容（已自动隐藏敏感信息）</h4>
      <pre class="pre">{{ active.requestBody || '—' }}</pre>
    </el-drawer>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { getOperationLogPage } from '@/api/modules/operationLog'

const loading = ref(false)
const list = ref([])
const total = ref(0)

const q = reactive({
  current: 1,
  size: 10,
  userId: '',
  keyword: '',
  startTime: '',
  endTime: '',
})

const range = ref([])

const drawer = ref(false)
const active = ref({})

function explainAction(row) {
  const uri = String(row?.uri || '')
  const method = String(row?.httpMethod || '').toUpperCase()

  if (uri.includes('/admin/auth/logout')) return '退出后台登录'
  if (uri.includes('/admin/operation-log/page')) return '查看操作足迹列表'
  if (uri.includes('/admin/statistics')) return '查看后台数据概览'

  if (uri.includes('/admin/system-notice') && method === 'POST') return '发布系统通知'
  if (uri.includes('/admin/system-notice') && method === 'GET') return '查看系统通知列表'

  if (uri.includes('/admin/withdraw') && uri.includes('/approve')) return '同意提现'
  if (uri.includes('/admin/withdraw') && uri.includes('/reject')) return '拒绝提现'
  if (uri.includes('/admin/withdraw') && method === 'GET') return '查看提现列表/详情'

  if (uri.includes('/admin/user') && uri.includes('/balance/recharge')) return '给用户充值余额'
  if (uri.includes('/admin/user') && uri.includes('/balance/deduct')) return '扣减用户余额'

  if (uri.includes('/admin/sjz-account') && uri.includes('/approve')) return '通过账号发布审核'
  if (uri.includes('/admin/sjz-account') && uri.includes('/reject')) return '驳回账号发布审核'
  if (uri.includes('/admin/sjz-account') && uri.includes('/unpublish')) return '下架账号'
  if (uri.includes('/admin/sjz-account') && uri.includes('/disable')) return '禁用账号'
  if (uri.includes('/admin/sjz-account') && uri.includes('/featured')) return '设置账号首页精选'
  if (uri.includes('/admin/sjz-account') && method === 'GET') return '查看账号列表/详情'

  if (uri.includes('/admin/order') && uri.includes('/arbitrate')) return '处理纠纷仲裁'
  if (uri.includes('/admin/order') && method === 'GET') return '查看订单列表/详情/纠纷'

  if (uri.includes('/admin/operate') && method === 'GET') return '查看运营配置'
  if (uri.includes('/admin/operate') && method === 'POST') return '新增运营配置'
  if (uri.includes('/admin/operate') && method === 'PUT') return '修改运营配置'
  if (uri.includes('/admin/operate') && method === 'DELETE') return '删除运营配置'

  if (uri.includes('/admin/category') && method === 'GET') return '查看游戏分类'
  if (uri.includes('/admin/category') && method === 'POST') return '新增游戏分类'
  if (uri.includes('/admin/category') && method === 'PUT') return '修改游戏分类'
  if (uri.includes('/admin/category') && method === 'DELETE') return '删除游戏分类'

  if (uri.includes('/admin/skin') && method === 'GET') return '查看皮肤字典'
  if (uri.includes('/admin/skin') && method === 'POST') return '新增皮肤字典'
  if (uri.includes('/admin/skin') && method === 'PUT') return '修改皮肤字典'
  if (uri.includes('/admin/skin') && method === 'DELETE') return '删除皮肤字典'

  return '系统操作'
}

function open(row) {
  active.value = row || {}
  drawer.value = true
}

function reset() {
  q.current = 1
  q.size = 10
  q.userId = ''
  q.keyword = ''
  range.value = []
  q.startTime = ''
  q.endTime = ''
  load()
}

async function load() {
  loading.value = true
  try {
    q.startTime = Array.isArray(range.value) && range.value.length ? range.value[0] : ''
    q.endTime = Array.isArray(range.value) && range.value.length ? range.value[1] : ''
    const params = {
      current: q.current,
      size: q.size,
      userId: q.userId ? Number(q.userId) : undefined,
      keyword: q.keyword || undefined,
      startTime: q.startTime || undefined,
      endTime: q.endTime || undefined,
    }
    const data = await getOperationLogPage(params)
    list.value = data?.records || data?.list || []
    total.value = Number(data?.total || 0)
  } catch (e) {
    console.warn(e)
    ElMessage.error(e?.message || '加载失败')
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.oplog-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
}
.op-user {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.op-user__name {
  font-weight: 700;
  color: var(--el-text-color-primary);
}
.op-user__sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.op-what {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.op-what__title {
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.op-what__sub {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
}
.pre {
  white-space: pre-wrap;
  word-break: break-word;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.5;
}
.sec-title {
  margin: 0 0 8px;
  font-size: 13px;
}
</style>

