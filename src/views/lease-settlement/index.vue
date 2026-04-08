<template>
  <div class="lease-settlement-page">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />

    <el-card shadow="never" v-loading="loading">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="mb"
        title="与订单完成结算一致：按累计租赁时长（小时）上限分档；最后一行 hourMax 须为极大值（如 99999999）。保存后即时读库生效。"
      />

      <el-table :data="tierRows" border stripe class="tier-table">
        <el-table-column prop="sortOrder" label="排序" width="88">
          <template #default="{ row }">
            <el-input-number v-model="row.sortOrder" :min="0" :max="9999" :step="1" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="累计时长 &lt;（小时）" min-width="140">
          <template #default="{ row }">
            <el-input-number v-model="row.hourMaxExclusive" :min="1" :max="99999999" :step="1" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="租赁方费率 %" width="130">
          <template #default="{ row }">
            <el-input-number v-model="row.buyerFeePercent" :min="0" :max="100" :precision="2" :step="0.5" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="出租方费率 %" width="130">
          <template #default="{ row }">
            <el-input-number v-model="row.sellerFeePercent" :min="0" :max="100" :precision="2" :step="0.5" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="补贴(元/天)" width="120">
          <template #default="{ row }">
            <el-input-number v-model="row.subsidyYuanPerDay" :min="0" :precision="2" :step="0.5" size="small" controls-position="right" />
          </template>
        </el-table-column>
      </el-table>

      <div class="actions">
        <el-button type="primary" :loading="saving" @click="saveTiers">保存全部档位</el-button>
        <el-button @click="load">重新加载</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { getLeaseSettlementTiers, putLeaseSettlementTiers } from '@/api/modules/leaseSettlement.js'

const pageMeta = {
  title: '结算档位',
  description: '租赁订单完成时按双方累计租赁时长分档计费与平台补贴；与「平台收费」中的成交额减免、费率下限共同生效。',
  apiRef: 'GET /admin/lease-settlement/tiers · PUT /admin/lease-settlement/tiers'
}

const loading = ref(false)
const saving = ref(false)
/** @type {import('vue').Ref<Array<Record<string, unknown>>>} */
const tierRows = ref([])

function tierToRow(t) {
  return {
    sortOrder: Number(t.sortOrder ?? 0),
    hourMaxExclusive: Number(t.hourMaxExclusive ?? 1),
    buyerFeePercent: Number(t.buyerFeePercent ?? 0),
    sellerFeePercent: Number(t.sellerFeePercent ?? 0),
    subsidyYuanPerDay: Number(t.subsidyYuanPerDay ?? 0)
  }
}

async function load() {
  loading.value = true
  try {
    const list = await getLeaseSettlementTiers()
    tierRows.value = (list || []).map(tierToRow)
  } catch (e) {
    ElMessage.error(e?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

function rowToPayload(row) {
  return {
    sortOrder: row.sortOrder,
    hourMaxExclusive: row.hourMaxExclusive,
    buyerFeePercent: row.buyerFeePercent,
    sellerFeePercent: row.sellerFeePercent,
    subsidyYuanPerDay: row.subsidyYuanPerDay
  }
}

async function saveTiers() {
  saving.value = true
  try {
    const tiers = tierRows.value.map(rowToPayload)
    await putLeaseSettlementTiers({ tiers })
    ElMessage.success('档位已保存')
    await load()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.lease-settlement-page {
  max-width: 1100px;
}
.mb {
  margin-bottom: 14px;
}
.tier-table {
  margin-bottom: 16px;
}
.actions {
  display: flex;
  gap: 10px;
}
</style>
