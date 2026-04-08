<template>
  <div class="user-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never">
      <el-form :model="form" label-width="100px" style="max-width: 480px">
        <el-form-item label="用户 ID" required>
          <el-input v-model="form.userId" placeholder="数据库用户主键 ID（数字）" clearable />
        </el-form-item>
        <el-form-item label="金额 (元)" required>
          <el-input-number v-model="form.amount" :min="0.01" :precision="2" :step="1" style="width: 100%" />
        </el-form-item>
        <el-form-item>
          <el-button type="success" @click="doRecharge" :loading="loading">充值余额</el-button>
          <el-button type="warning" @click="doDeduct" :loading="loading">扣减余额</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { rechargeUserBalance, deductUserBalance } from '@/api/modules/user'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

const loading = ref(false)
const form = reactive({
  userId: '',
  amount: undefined
})

function parseUserId() {
  const id = String(form.userId || '').trim()
  if (!id) {
    ElMessage.error('请填写用户 ID')
    return null
  }
  if (!/^\d+$/.test(id)) {
    ElMessage.error('用户 ID 须为数字')
    return null
  }
  return id
}

async function doRecharge() {
  const id = parseUserId()
  if (id == null || form.amount == null) {
    if (form.amount == null) ElMessage.error('请填写金额')
    return
  }
  try {
    await ElMessageBox.confirm(`向用户 ${id} 充值 ￥${form.amount}？`, '确认充值', { type: 'warning' })
    loading.value = true
    await rechargeUserBalance(id, { amount: form.amount })
    ElMessage.success('充值成功')
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  } finally {
    loading.value = false
  }
}

async function doDeduct() {
  const id = parseUserId()
  if (id == null || form.amount == null) {
    if (form.amount == null) ElMessage.error('请填写金额')
    return
  }
  try {
    await ElMessageBox.confirm(`从用户 ${id} 扣减 ￥${form.amount}？`, '确认扣减', { type: 'warning' })
    loading.value = true
    await deductUserBalance(id, { amount: form.amount })
    ElMessage.success('扣减成功')
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.user-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
