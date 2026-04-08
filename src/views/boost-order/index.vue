<template>
  <div class="boost-order-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />

    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="订单号、服务名、下单联系方式；或用户手机/昵称/登录名"
            clearable
            style="width: 320px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 120px">
            <el-option label="待支付" :value="0" />
            <el-option label="已支付" :value="1" />
            <el-option label="已取消" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never">
      <el-table :data="list" border stripe v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column prop="serviceTitle" label="服务" min-width="140" />
        <el-table-column label="客户信息" min-width="260">
          <template #default="{ row }">
            <div class="user-cell">
              <div><span class="user-lbl">用户ID</span>{{ row.userId ?? '—' }}</div>
              <div><span class="user-lbl">登录名</span>{{ row.userUsername || '—' }}</div>
              <div><span class="user-lbl">昵称</span>{{ row.userNickname || '—' }}</div>
              <div><span class="user-lbl">手机</span>{{ row.userPhone || '—' }}</div>
            </div>
            <el-button type="primary" link size="small" @click="openCustomerDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="contact" label="下单预留联系方式" min-width="140" show-overflow-tooltip />
        <el-table-column label="支付方式" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ payMethodText(row.payMethod) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payAmount" label="支付金额" width="100" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="tagType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="需求备注" min-width="220" show-overflow-tooltip />
        <el-table-column prop="payTime" label="支付时间" width="170" />
        <el-table-column prop="createTime" label="下单时间" width="170" />
      </el-table>

      <div class="pager">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :total="total"
          :current-page="query.current"
          :page-size="query.size"
          @current-change="onPageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="customerVisible" title="客户信息" width="480px" destroy-on-close>
      <template v-if="customerRow">
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="用户ID">{{ customerRow.userId ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="登录名">{{ customerRow.userUsername || '—' }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ customerRow.userNickname || '—' }}</el-descriptions-item>
          <el-descriptions-item label="注册手机">{{ customerRow.userPhone || '—' }}</el-descriptions-item>
          <el-descriptions-item label="下单预留联系方式">{{ customerRow.contact || '—' }}</el-descriptions-item>
          <el-descriptions-item label="订单号">{{ customerRow.orderNo || '—' }}</el-descriptions-item>
          <el-descriptions-item label="服务">{{ customerRow.serviceTitle || '—' }}</el-descriptions-item>
        </el-descriptions>
        <p class="detail-hint">以上来自平台用户资料与订单填写，联系用户时请核对身份。</p>
      </template>
      <template #footer>
        <el-button @click="customerVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { getBoostOrderPage } from '@/api/modules/boostOrder'

const pageMeta = usePageMeta()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const customerVisible = ref(false)
/** @type {import('vue').Ref<Record<string, any> | null>} */
const customerRow = ref(null)

const query = reactive({
  current: 1,
  size: 10,
  status: 1,
  keyword: '',
})

const statusText = (s) => (s === 1 ? '已支付' : s === 0 ? '待支付' : '已取消')
const tagType = (s) => (s === 1 ? 'success' : s === 0 ? 'warning' : 'info')
const payMethodText = (m) => {
  const v = String(m || 'balance').toLowerCase()
  if (v === 'wechat') return '微信'
  if (v === 'alipay') return '支付宝'
  return '余额'
}

async function load() {
  loading.value = true
  try {
    const data = await getBoostOrderPage({
      current: query.current,
      size: query.size,
      status: query.status ?? undefined,
      keyword: query.keyword || undefined,
    })
    list.value = data?.records || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function onSearch() {
  query.current = 1
  load()
}

function onReset() {
  query.current = 1
  query.status = 1
  query.keyword = ''
  load()
}

function onPageChange(p) {
  query.current = p
  load()
}

function openCustomerDetail(row) {
  customerRow.value = row
  customerVisible.value = true
}

onMounted(load)
</script>

<style scoped>
.boost-order-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.filter-card {
  border-radius: 8px;
}
.muted {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.user-cell {
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 4px;
}
.user-lbl {
  display: inline-block;
  width: 52px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  margin-right: 6px;
}
.detail-hint {
  margin: 12px 0 0;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
}
.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
