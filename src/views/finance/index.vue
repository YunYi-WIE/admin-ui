<template>
  <div class="finance-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="withdrawSearch" class="form-inline mb-20">
        <el-form-item label="关键词">
          <el-input v-model="withdrawSearch.keyword" placeholder="实名 / 银行卡号" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="withdrawSearch.status" placeholder="全部状态" style="width: 140px" clearable>
            <el-option label="待审核" :value="0" />
            <el-option label="已同意" :value="1" />
            <el-option label="已拒绝" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="searchWithdraw">查询</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="withdrawData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="记录ID" width="100" align="center" />
        <el-table-column label="金额" width="120" align="center">
          <template #default="scope">
            <span class="amount-text">￥{{ scope.row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="收款信息" min-width="220">
          <template #default="scope">
            <div class="pay-info">
              <div>姓名：{{ scope.row.realName || '—' }}</div>
              <div>银行卡：{{ scope.row.bankCard || scope.row.bankcard || '—' }}</div>
              <div v-if="scope.row.phone">手机：{{ scope.row.phone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 0" type="warning">待审核</el-tag>
            <el-tag v-else-if="scope.row.status === 1" type="success">已同意</el-tag>
            <el-tag v-else type="danger">已拒绝</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="170" align="center" />
        <el-table-column label="审核信息" min-width="160" align="center">
          <template #default="scope">
            <template v-if="scope.row.status !== 0">
              <div class="audit-mini">{{ scope.row.auditNickname || '—' }}</div>
              <div class="audit-mini muted">{{ scope.row.auditTime }}</div>
            </template>
            <span v-else class="text-muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <template v-if="scope.row.status === 0">
              <el-button type="success" link :icon="Check" @click="handleApprove(scope.row)">同意</el-button>
              <el-button type="danger" link :icon="Close" @click="handleReject(scope.row)">拒绝</el-button>
            </template>
            <span v-else class="text-muted">{{ scope.row.rejectReason || '—' }}</span>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :total="withdrawTotal"
          :current-page="withdrawPage.current"
          :page-size="withdrawPage.size"
          @current-change="handleWithdrawPageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Check, Close } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getWithdrawList, approveWithdraw, rejectWithdraw } from '@/api/modules/finance'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()
const loading = ref(false)
/** status 用 null 表示「全部」，避免与待审核 0 混淆 */
const withdrawSearch = reactive({ keyword: '', status: null })
const withdrawData = ref([])
const withdrawTotal = ref(0)
const withdrawPage = reactive({ current: 1, size: 10 })

function formatMoney(v) {
  if (v == null || v === '') return '0.00'
  const n = typeof v === 'number' ? v : parseFloat(String(v))
  return Number.isFinite(n) ? n.toFixed(2) : String(v)
}

function formatTime(v) {
  if (v == null || v === '') return '—'
  if (typeof v === 'string') return v.replace('T', ' ').replace(/\.\d{3}Z?$/, '').slice(0, 19)
  if (Array.isArray(v) && v.length >= 6) {
    const pad = (x) => String(x).padStart(2, '0')
    const [y, mo, d, h, mi, s] = v
    return `${y}-${pad(mo)}-${pad(d)} ${pad(h)}:${pad(mi)}:${pad(s || 0)}`
  }
  return String(v)
}

function mapRow(item) {
  const status = item.status != null ? Number(item.status) : 0
  return {
    id: item.id,
    amount: formatMoney(item.amount),
    realName: item.realName,
    bankCard: item.bankCard,
    phone: item.phone,
    status,
    applyTime: formatTime(item.createTime ?? item.applyTime),
    rejectReason: item.rejectReason,
    auditNickname: item.auditNickname || '',
    auditTime: formatTime(item.auditTime)
  }
}

const loadWithdrawData = async () => {
  loading.value = true
  try {
    const params = {
      current: withdrawPage.current,
      size: withdrawPage.size,
      keyword: withdrawSearch.keyword || undefined,
      status: withdrawSearch.status === '' || withdrawSearch.status === null || withdrawSearch.status === undefined
        ? undefined
        : withdrawSearch.status
    }
    const data = await getWithdrawList(params)
    const records = data.records || data.list || []
    withdrawTotal.value = data.total ?? 0
    withdrawData.value = records.map(mapRow)
  } catch (error) {
    console.error('加载提现数据失败:', error)
    ElMessage.error(error?.message || '加载提现数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadWithdrawData()
})

const searchWithdraw = () => {
  withdrawPage.current = 1
  loadWithdrawData()
}

const handleWithdrawPageChange = (p) => {
  withdrawPage.current = p
  loadWithdrawData()
}

const handleApprove = async (row) => {
  try {
    await ElMessageBox.confirm(`确认同意提现申请 #${row.id}，金额 ￥${row.amount}？`, '同意提现', {
      type: 'warning',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    })
    await approveWithdraw(row.id)
    ElMessage.success('已同意')
    loadWithdrawData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handleReject = async (row) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入拒绝原因', '拒绝提现', {
      confirmButtonText: '提交',
      cancelButtonText: '取消',
      inputPattern: /\S/,
      inputErrorMessage: '原因不能为空'
    })
    await rejectWithdraw(row.id, { rejectReason: value })
    ElMessage.success('已拒绝')
    loadWithdrawData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}
</script>

<style scoped>
.finance-container {
  height: 100%;
}
.filter-card {
  border-radius: 8px;
}
.mb-20 {
  margin-bottom: 20px;
}
.amount-text {
  color: #f56c6c;
  font-weight: bold;
}
.pay-info {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}
.text-muted {
  color: #909399;
  font-size: 12px;
}
.audit-mini {
  font-size: 12px;
  line-height: 1.4;
}
.audit-mini.muted {
  color: #909399;
}
.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
