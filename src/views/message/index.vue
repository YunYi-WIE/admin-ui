<template>
  <div class="message-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-row :gutter="20">
      <el-col :span="10">
        <el-card shadow="never" class="box-card">
          <template #header>
            <div class="card-header"><el-icon><Promotion /></el-icon> 发送系统通知</div>
          </template>

          <el-form :model="msgForm" label-width="80px" label-position="top">
            <el-form-item label="通知标题" required>
              <el-input v-model="msgForm.title" placeholder="标题" maxlength="80" show-word-limit />
            </el-form-item>

            <el-form-item label="通知内容" required>
              <el-input
                v-model="msgForm.content"
                type="textarea"
                :rows="8"
                placeholder="正文（接口字段：title、content）"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :icon="Promotion" class="w-100" @click="sendMessage">发布</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="14">
        <el-card shadow="never" class="box-card">
          <template #header>
            <div class="card-header"><el-icon><Clock /></el-icon> 历史通知</div>
          </template>

          <el-table :data="historyData" border stripe style="width: 100%" height="450" v-loading="loading">
            <el-table-column label="标题" min-width="160">
              <template #default="scope">
                <span class="fw-bold text-dark">{{ scope.row.title }}</span>
              </template>
            </el-table-column>
            <el-table-column label="内容" min-width="250">
              <template #default="scope">
                <div class="msg-content">{{ scope.row.content }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="sendTime" label="时间" width="170" align="center" />
          </el-table>
          <div class="pagination-wrap">
            <el-pagination
              background
              layout="total, prev, pager, next"
              :total="total"
              :current-page="page.current"
              :page-size="page.size"
              @current-change="handlePageChange"
            />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { Promotion, Clock } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { publishSystemNotice, getSystemNoticeList } from '@/api/modules/systemNotice'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

const msgForm = reactive({
  title: '',
  content: ''
})

const historyData = ref([])
const loading = ref(false)
const total = ref(0)
const page = reactive({ current: 1, size: 10 })

const loadHistoryData = async () => {
  loading.value = true
  try {
    const data = await getSystemNoticeList({
      current: page.current,
      size: page.size
    })
    const records = data.records || data.list || []
    total.value = data.total ?? 0
    historyData.value = records.map((item) => ({
      id: item.id,
      title: item.title,
      content: item.content,
      sendTime: item.createTime || item.publishTime || ''
    }))
  } catch (error) {
    console.error('加载历史记录失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadHistoryData()
})

const sendMessage = async () => {
  if (!msgForm.title?.trim() || !msgForm.content?.trim()) {
    ElMessage.error('标题和内容不能为空')
    return
  }
  try {
    await ElMessageBox.confirm('确认发布系统通知？', '确认', { type: 'warning' })
    await publishSystemNotice({
      title: msgForm.title.trim(),
      content: msgForm.content.trim()
    })
    ElMessage.success('已发布')
    msgForm.title = ''
    msgForm.content = ''
    loadHistoryData()
  } catch (error) {
    if (error !== 'cancel') console.error(error)
  }
}

const handlePageChange = (newPage) => {
  page.current = newPage
  loadHistoryData()
}
</script>

<style scoped>
.message-container {
  height: 100%;
}
.box-card {
  border-radius: 8px;
  height: 100%;
}
.card-header {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}
.w-100 {
  width: 100%;
  font-size: 16px;
  padding: 20px 0;
}
.fw-bold {
  font-weight: bold;
}
.text-dark {
  color: #303133;
}
.msg-content {
  font-size: 13px;
  color: #909399;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}
.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
