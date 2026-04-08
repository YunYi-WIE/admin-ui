<template>
  <div class="rent-valuation-page">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />

    <el-card shadow="never" v-loading="loading">
      <el-alert type="info" :closable="false" show-icon class="mb" title="与图片一致：按哈弗币 M 分档配置「每 10M 单价（元）」；最高档 max 留空。支持 0.1 元步长（如 23.5→23.4）。" />

      <div class="landlord-row">
        <span class="lbl">出租方每10M最低价（元）</span>
        <el-input-number v-model="landlordMin" :min="0.01" :max="999" :precision="2" :step="0.1" controls-position="right" />
        <el-button type="primary" :loading="savingFloor" @click="saveLandlordFloor">保存底价</el-button>
      </div>
      <p class="hint">与「平台收费」页同一字段；任一处保存会覆盖。</p>

      <el-table :data="tierRows" border stripe class="tier-table">
        <el-table-column prop="sortOrder" label="排序" width="88">
          <template #default="{ row }">
            <el-input-number v-model="row.sortOrder" :min="0" :max="9999" :step="1" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="min M（含）" width="140">
          <template #default="{ row }">
            <el-input-number v-model="row.minM" :min="0" :precision="2" :step="1" size="small" controls-position="right" />
          </template>
        </el-table-column>
        <el-table-column label="max M（含，空=无上限）" min-width="160">
          <template #default="{ row }">
            <el-input v-model="row.maxMInput" size="small" placeholder="空=无上限" clearable />
          </template>
        </el-table-column>
        <el-table-column label="每10M单价（元）" width="160">
          <template #default="{ row }">
            <el-input-number v-model="row.pricePer10m" :min="0.01" :precision="2" :step="0.1" size="small" controls-position="right" />
          </template>
        </el-table-column>
      </el-table>

      <div class="actions">
        <el-button type="primary" :loading="savingTiers" @click="saveTiers">保存全部档位</el-button>
        <el-button @click="load">重新加载</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { getRentValuationConfig, putRentValuationTiers, putRentValuationLandlordFloor } from '@/api/modules/rentValuation.js'

const pageMeta = {
  title: '租价估值',
  description: '哈弗币分档「每10M单价」与出租方底价；用于 C 端建议时租与发布校验。',
  apiRef: 'GET /admin/rent-valuation/config · PUT /admin/rent-valuation/tiers'
}

const loading = ref(false)
const savingTiers = ref(false)
const savingFloor = ref(false)
const landlordMin = ref(14)
/** @type {import('vue').Ref<Array<{sortOrder:number,minM:number,maxMInput:string,pricePer10m:number}>>} */
const tierRows = ref([])

function tierToRow(t) {
  const maxM = t.maxM
  return {
    sortOrder: Number(t.sortOrder ?? 0),
    minM: Number(t.minM ?? 0),
    maxMInput: maxM === null || maxM === undefined || maxM === '' ? '' : String(maxM),
    pricePer10m: Number(t.pricePer10m ?? 0)
  }
}

async function load() {
  loading.value = true
  try {
    const data = await getRentValuationConfig()
    landlordMin.value = Number(data?.landlordMinRatePer10m ?? 14)
    tierRows.value = (data?.tiers || []).map(tierToRow)
  } catch (e) {
    ElMessage.error(e?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

function rowToPayload(row) {
  const maxRaw = (row.maxMInput || '').trim()
  let maxM = null
  if (maxRaw !== '') {
    const n = Number(maxRaw)
    if (!Number.isFinite(n)) {
      throw new Error('max M 须为数字或留空')
    }
    maxM = n
  }
  return {
    sortOrder: row.sortOrder,
    minM: row.minM,
    maxM,
    pricePer10m: row.pricePer10m
  }
}

async function saveTiers() {
  savingTiers.value = true
  try {
    const tiers = tierRows.value.map(rowToPayload)
    await putRentValuationTiers({ tiers })
    ElMessage.success('档位已保存')
    await load()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    savingTiers.value = false
  }
}

async function saveLandlordFloor() {
  savingFloor.value = true
  try {
    await putRentValuationLandlordFloor(landlordMin.value)
    ElMessage.success('出租方底价已保存')
    await load()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    savingFloor.value = false
  }
}

onMounted(() => {
  load()
})
</script>

<style scoped>
.rent-valuation-page {
  max-width: 960px;
}
.mb {
  margin-bottom: 14px;
}
.landlord-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}
.lbl {
  font-size: 14px;
  color: var(--el-text-color-primary);
}
.hint {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin: 0 0 16px;
}
.tier-table {
  margin-bottom: 16px;
}
.actions {
  display: flex;
  gap: 10px;
}
</style>
