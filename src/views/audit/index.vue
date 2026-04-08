<template>
  <div class="audit-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="账号标题">
          <el-input v-model="searchForm.keyword" placeholder="请输入标题关键词" clearable />
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="2" />
            <el-option label="已上架" value="3" />
            <el-option label="已驳回" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
        <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="accountCode" label="账号编号" width="140" align="center" />
        <el-table-column prop="ownerId" label="发布用户ID" width="110" align="center" />
        <el-table-column prop="ratioInfo" label="账号标题" min-width="260" show-overflow-tooltip />
        <el-table-column prop="game" label="所属游戏" width="120" align="center">
          <template #default="scope">
            <el-tag size="small" type="info">{{ scope.row.game }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rent" label="租金" width="120" align="center">
          <template #default="scope">
            <span style="color: #f56c6c; font-weight: bold;">￥{{ scope.row.rent || 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="提交时间" width="180" align="center" />
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 2" type="warning">待审核</el-tag>
            <el-tag v-else-if="scope.row.status === 3" type="success">已上架</el-tag>
            <el-tag v-else-if="scope.row.status === 4" type="info">交易中</el-tag>
            <el-tag v-else-if="scope.row.status === 5" type="danger">已驳回</el-tag>
            <el-tag v-else-if="scope.row.status === 1" type="">未发布</el-tag>
            <el-tag v-else-if="scope.row.status === 6" type="info">已禁用</el-tag>
            <el-tag v-else type="info">未知</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              v-if="scope.row.status === 2" 
              type="primary" 
              link 
              :icon="View"
              @click="openAuditDrawer(scope.row)"
            >
              进行审核
            </el-button>
            <el-button 
              v-else 
              type="info" 
              link 
              @click="openAuditDrawer(scope.row)"
            >
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="total"
          :current-page="page.current"
          :page-size="page.size"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-drawer
      v-model="drawerVisible"
      title="账号发布审核详细资料"
      size="50%"
      destroy-on-close
    >
      <div v-if="currentAudit" class="audit-details">
        <el-descriptions title="基础参数" :column="2" border class="desc-box">
          <el-descriptions-item label="账号编号">{{ currentAudit.accountCode }}</el-descriptions-item>
          <el-descriptions-item label="发布用户">{{ currentAudit.ownerId ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="游戏大区">{{ currentAudit.regionAdcode ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="哈弗币">{{ currentAudit.hafuCoin ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="安全箱类型">{{ mapInsurance(currentAudit.insurance) }}</el-descriptions-item>
          <el-descriptions-item label="上号方式">{{ mapLoginMethod(currentAudit.loginMethod) }}</el-descriptions-item>
          <el-descriptions-item label="租金/押金/合计">
            <b>￥{{ currentAudit.rent ?? 0 }}</b> / ￥{{ currentAudit.deposit ?? 0 }} / ￥{{ currentAudit.totalAmount ?? 0 }}
          </el-descriptions-item>
          <el-descriptions-item label="租期(天)">{{ currentAudit.leaseDays ?? '—' }}</el-descriptions-item>
          <el-descriptions-item label="段位/等级/KD">{{ currentAudit.rankLevel ?? '—' }} / {{ currentAudit.level ?? '—' }} / {{ currentAudit.kd ?? '—' }}</el-descriptions-item>
          <el-descriptions-item v-if="currentAudit.status === 5" label="驳回原因">
            <span style="color:#ee0a24">{{ currentAudit.auditRejectReason || '—' }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <el-divider />

        <h3 class="gallery-title">防封与资产截图核验</h3>
        
        <div class="image-group">
          <h4>1. 封禁历史查询截图</h4>
          <el-image
            class="audit-img"
            :src="firstImage(currentAudit.banRecordScreenshot)"
            :preview-src-list="auditPreviewList"
            :initial-index="auditPreviewStartIndex.ban"
            :z-index="5200"
            preview-teleported
            fit="cover"
          />
        </div>

        <div class="image-group">
          <h4>2. 游戏角色截图</h4>
          <el-image
            class="audit-img"
            :src="firstImage(currentAudit.otherScreenshot)"
            :preview-src-list="auditPreviewList"
            :initial-index="auditPreviewStartIndex.other"
            :z-index="5200"
            preview-teleported
            fit="cover"
          />
        </div>

        <div class="image-group">
          <h4>3. 主仓库/保险箱截图</h4>
          <el-image
            class="audit-img"
            :src="firstImage(currentAudit.warehouseScreenshot)"
            :preview-src-list="auditPreviewList"
            :initial-index="auditPreviewStartIndex.warehouse"
            :z-index="5200"
            preview-teleported
            fit="cover"
          />
        </div>

      </div>

      <template #footer>
        <div v-if="currentAudit?.status === 2" style="flex: auto; text-align: right;">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="danger" :icon="Close" @click="handleReject">驳回申请</el-button>
          <el-button type="success" :icon="Check" @click="handleApprove">核验通过并上架</el-button>
        </div>
        <div v-else style="flex: auto; text-align: right;">
          <el-button type="primary" @click="drawerVisible = false">关闭</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { Search, View, Check, Close } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getAccountList, getAccountDetail, approveAccount, rejectAccount } from '@/api/modules/sjzAccount';
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

// 搜索表单状态
const searchForm = reactive({
  keyword: '',
  status: '2'
});
const loading = ref(false);

// 表格数据
const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });

// 抽屉控制与当前选中的数据
const drawerVisible = ref(false);
const currentAudit = ref(null);

// 加载数据
const loadData = async () => {
  loading.value = true;
  try {
    const params = {
      current: page.current,
      size: page.size,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status ? parseInt(searchForm.status, 10) : undefined
    };
    const data = await getAccountList(params);
    tableData.value = data?.records || data?.data?.records || [];
    total.value = data?.total || data?.data?.total || 0;
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false;
  }
};

const splitImages = (value) => {
  if (!value) return [];
  return String(value)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

const firstImage = (value) => splitImages(value)[0] || '';

/** 与详情抽屉绑定的稳定预览列表，避免每次渲染新建数组导致 ElImageViewer 反复刷新闪烁 */
const auditPreviewList = computed(() => {
  const a = currentAudit.value;
  if (!a) return [];
  return [
    ...splitImages(a.banRecordScreenshot),
    ...splitImages(a.otherScreenshot),
    ...splitImages(a.warehouseScreenshot),
  ];
});

/** 三组截图在合并列表中的起始下标（与 auditPreviewList 顺序一致：封禁 → 角色 → 仓库） */
const auditPreviewStartIndex = computed(() => {
  const a = currentAudit.value;
  if (!a) return { ban: 0, other: 0, warehouse: 0 };
  const banLen = splitImages(a.banRecordScreenshot).length;
  const otherLen = splitImages(a.otherScreenshot).length;
  return {
    ban: 0,
    other: banLen,
    warehouse: banLen + otherLen,
  };
});

// 保险箱映射
const mapInsurance = (insurance) => {
  const map = { 1: '基础安全箱(1x2)', 2: '进阶安全箱(2x2)', 3: '高级安全箱(2x3)', 4: '顶级安全箱(3x3)' };
  return map[insurance] || '未知';
};

// 上号方式映射
const mapLoginMethod = (method) => {
  const map = { 1: 'QQ账密', 2: 'QQ扫码', 3: '微信账密', 4: '微信扫码' };
  return map[method] || '未知';
};

onMounted(() => {
  loadData();
});

// 触发搜索
const handleSearch = () => {
  page.current = 1;
  loadData();
};

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = '';
  searchForm.status = '';
  page.current = 1;
  loadData();
};

// 分页变化
const handlePageChange = (newPage) => {
  page.current = newPage;
  loadData();
};

// 打开审核抽屉
const openAuditDrawer = (row) => {
  drawerVisible.value = true;
  currentAudit.value = null;
  getAccountDetail(row.id ?? row.backendId ?? row.accountId)
    .then((res) => {
      currentAudit.value = res?.data || res;
    })
    .catch(() => {
      currentAudit.value = row;
      ElMessage.error('加载详情失败，已回退到列表数据')
    });
};

// 🚀 核心操作：驳回
const handleReject = () => {
  ElMessageBox.prompt('请输入驳回原因 (将通过系统消息通知用户)', '驳回申请', {
    confirmButtonText: '确定驳回',
    cancelButtonText: '取消',
    inputPattern: /\S/,
    inputErrorMessage: '驳回原因不能为空',
    type: 'warning'
  }).then(async ({ value }) => {
    try {
      await rejectAccount(currentAudit.value.id, { reason: value });
      currentAudit.value.status = 5;
      drawerVisible.value = false;
      ElMessage.success(`已驳回该申请，原因：${value}`);
      loadData(); // 刷新列表
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {});
};

// 🚀 核心操作：通过
const handleApprove = () => {
  ElMessageBox.confirm(
    '核验无误，确认将该账号上架到租号大厅吗？',
    '通过审核',
    { confirmButtonText: '确认上架', cancelButtonText: '取消', type: 'success' }
  ).then(async () => {
    try {
      await approveAccount(currentAudit.value.id);
      currentAudit.value.status = 3;
      drawerVisible.value = false;
      ElMessage.success('审核通过！账号已成功上架！');
      loadData(); // 刷新列表
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {});
};
</script>

<style scoped>
.audit-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.filter-card {
  border-radius: 8px;
}
.table-card {
  border-radius: 8px;
}
.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 抽屉内详细信息样式 */
.audit-details {
  padding: 0 10px;
}
.desc-box {
  margin-bottom: 20px;
}
.gallery-title {
  font-size: 16px;
  color: #303133;
  margin-bottom: 15px;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}
.image-group {
  margin-bottom: 20px;
  background: #f8f9fa;
  padding: 15px;
  border-radius: 8px;
}
.image-group h4 {
  margin: 0 0 10px 0;
  color: #606266;
  font-size: 14px;
}
.audit-img {
  width: 240px;
  height: 140px;
  border-radius: 6px;
  border: 1px solid #ebeef5;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.audit-img:hover {
  border-color: #c6e2ff;
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.2);
}
</style>