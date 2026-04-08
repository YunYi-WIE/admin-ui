<template>
  <div class="dispute-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="关联订单号">
          <el-input v-model="searchForm.orderId" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="仲裁状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" style="width: 140px" clearable>
            <el-option label="等待客服介入" value="pending" />
            <el-option label="举证处理中" value="processing" />
            <el-option label="仲裁已完结" value="resolved" />
          </el-select>
        </el-form-item>
        <el-form-item label="纠纷类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" style="width: 140px" clearable>
            <el-option label="密码错误/无法登录" value="1" />
            <el-option label="账号被顶/被冻结" value="2" />
            <el-option label="资产被毁/违规开挂" value="3" />
            <el-option label="描述与实际不符" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">检索案卷</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="disputeId" label="仲裁案号" width="130" align="center">
          <template #default="scope">
            <span class="fw-bold">{{ scope.row.disputeId }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="orderId" label="关联订单" width="160" align="center">
          <template #default="scope">
            <el-link type="primary" :underline="false">{{ scope.row.orderId }}</el-link>
          </template>
        </el-table-column>
        
        <el-table-column label="申诉方" width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.initiatorRole === 'buyer' ? 'primary' : 'warning'">
              {{ scope.row.initiatorRole === 'buyer' ? '租客(买家)' : '号主(卖家)' }}
            </el-tag>
            <div class="user-name">{{ scope.row.initiatorName }}</div>
          </template>
        </el-table-column>

        <el-table-column label="纠纷原因及诉求" min-width="250">
          <template #default="scope">
            <div class="dispute-reason">
              <el-tag size="small" type="danger" effect="plain">{{ scope.row.typeStr }}</el-tag>
              <span class="reason-text">{{ scope.row.reason }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="amount" label="涉案金额" width="100" align="center">
          <template #default="scope">
            <span class="danger-text">￥{{ scope.row.amount }}</span>
          </template>
        </el-table-column>

        <el-table-column label="当前状态" width="120" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'pending'" type="danger" effect="dark">等待介入</el-tag>
            <el-tag v-else-if="scope.row.status === 'processing'" type="warning" effect="dark">举证处理中</el-tag>
            <el-tag v-else-if="scope.row.status === 'rejected'" type="info" effect="dark">已驳回</el-tag>
            <el-tag v-else type="success" effect="dark">已完结</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="发起时间" width="160" align="center" />

        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              v-if="scope.row.status !== 'resolved' && scope.row.status !== 'rejected'" 
              type="danger" 
              link 
              :icon="Stamp" 
              @click="openArbitration(scope.row)"
            >
              进行判决
            </el-button>
            <el-button 
              v-else 
              type="info" 
              link 
              :icon="Document" 
              @click="openArbitration(scope.row)"
            >
              查看卷宗
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination background layout="total, prev, pager, next" :total="total" :current-page="page.current" :page-size="page.size" @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-drawer v-model="drawerVisible" title="客服仲裁处理中心" size="55%" destroy-on-close>
      <div v-if="currentCase" class="drawer-content">
        
        <el-alert title="请仔细核对双方证据后做出判决，判决后资金将立即原路退回或打款给卖家！" type="warning" show-icon :closable="false" class="mb-20" />
        
        <el-descriptions title="涉事订单快照" :column="2" border class="mb-20">
          <el-descriptions-item label="订单编号">{{ currentCase.orderId }}</el-descriptions-item>
          <el-descriptions-item label="冻结资金">
            <span class="danger-text fw-bold">￥{{ currentCase.amount }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="租客 (买家)">{{ currentCase.buyer }}</el-descriptions-item>
          <el-descriptions-item label="号主 (卖家)">{{ currentCase.seller }}</el-descriptions-item>
        </el-descriptions>

        <div class="evidence-arena">
          <div class="evidence-box plaintiff">
            <div class="box-header">
              <el-tag type="danger">原告: {{ currentCase.initiatorName }} ({{ currentCase.initiatorRole === 'buyer' ? '买家' : '卖家' }})</el-tag>
              <span class="time">{{ currentCase.createTime }}</span>
            </div>
            <div class="box-body">
              <div class="desc"><strong>诉求说明：</strong>{{ currentCase.reason }}</div>
              <div class="evidence-imgs">
                <el-image 
                  v-for="(img, idx) in currentCase.evidence" 
                  :key="idx"
                  class="ev-img" 
                  :src="img" 
                  :preview-src-list="currentCase.evidence"
                  fit="cover"
                />
              </div>
            </div>
          </div>

          <div class="evidence-box defendant">
            <div class="box-header">
              <el-tag type="info">被告: {{ currentCase.defendantName }} ({{ currentCase.initiatorRole === 'buyer' ? '卖家' : '买家' }})</el-tag>
            </div>
            <div class="box-body">
              <div v-if="currentCase.counterEvidence" class="desc"><strong>申辩说明：</strong>{{ currentCase.counterReason }}</div>
              <div v-else class="desc text-muted">被告暂未提交申辩证据，或已放弃申辩。</div>
            </div>
          </div>
        </div>

        <div v-if="currentCase.status !== 'resolved' && currentCase.status !== 'rejected'" class="judge-panel">
          <div class="section-title"><el-icon><Stamp /></el-icon> 仲裁判决结果</div>
          <el-form label-width="100px" class="judge-form">
            <el-form-item label="判决倾向">
              <el-radio-group v-model="arbitrationForm.result">
                <el-radio label="refund" border>支持买家 (全额退款)</el-radio>
                <el-radio label="pay" border>支持卖家 (打款给卖家)</el-radio>
                <el-radio label="split" border>协商平摊 (各退一半)</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="判决说明">
              <el-input 
                v-model="arbitrationForm.remark" 
                type="textarea" 
                :rows="3" 
                placeholder="请输入判决理由，此理由将通过站内信发送给交易双方" 
              />
            </el-form-item>
          </el-form>
        </div>
        
        <el-result
          v-else-if="currentCase.status === 'resolved'"
          icon="success"
          title="仲裁已完结"
          sub-title="资金已根据判决结果划拨完毕"
        >
          <template #extra>
            <p style="color: #666;">判决理由：{{ currentCase.resolveRemark }}</p>
          </template>
        </el-result>
        <el-result
          v-else
          icon="info"
          title="纠纷已驳回"
          sub-title="本条记录已关闭，无需仲裁划扣"
        />

      </div>
      
      <template #footer>
        <el-button @click="drawerVisible = false">{{ (currentCase?.status === 'resolved' || currentCase?.status === 'rejected') ? '关闭卷宗' : '暂缓处理' }}</el-button>
        <el-button 
          v-if="currentCase?.status !== 'resolved' && currentCase?.status !== 'rejected'" 
          type="danger" 
          :icon="Stamp" 
          @click="submitArbitration"
        >
          确认执行判决
        </el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { Search, Stamp, Document } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getOrderList, getOrderDetail, arbitrateOrder } from '@/api/modules/order';
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

const searchForm = reactive({ orderId: '', status: '', type: '' });
const loading = ref(false);

const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });

function normalizeOrderPagePayload(raw) {
  if (raw == null) return { records: [], total: 0 }
  if (Array.isArray(raw)) return { records: raw, total: raw.length }
  const nested = raw.page ?? raw.data ?? raw
  const records =
    raw.records ??
    raw.list ??
    raw.rows ??
    raw.content ??
    nested.records ??
    nested.list ??
    nested.rows ??
    []
  let totalRow = raw.total ?? nested.total ?? raw.totalRow ?? nested.totalRow
  if (totalRow == null) totalRow = records.length
  return { records: Array.isArray(records) ? records : [], total: Number(totalRow) || 0 }
}

function unwrapAdminOrderDetail(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.order != null && Array.isArray(raw.disputes)) return raw;
  const inner = raw.data;
  if (inner && inner.order != null && Array.isArray(inner.disputes)) return inner;
  return null;
}

function pickLatestDispute(disputes) {
  if (!Array.isArray(disputes) || !disputes.length) return null;
  return [...disputes].sort((a, b) => {
    const ta = new Date(a.createTime || 0).getTime();
    const tb = new Date(b.createTime || 0).getTime();
    if (tb !== ta) return tb - ta;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  })[0];
}

// 列表仅含纠纷单（hasDispute=1），详情从 /admin/order/detail 取 disputes
const loadDisputeData = async () => {
  loading.value = true;
  try {
    const params = {
      current: page.current,
      size: page.size,
      hasDispute: 1,
      orderNo: searchForm.orderId?.trim() || undefined,
    };
    const data = await getOrderList(params);
    const { records, total: t } = normalizeOrderPagePayload(data);
    total.value = t;

    const detailPayloads = await Promise.all(
      records.map((r) =>
        getOrderDetail(r.id).catch(() => null)
      )
    );

    tableData.value = records.map((item, idx) => {
      const detail = unwrapAdminOrderDetail(detailPayloads[idx]);
      const orderEntity = detail?.order ?? item;
      const d = pickLatestDispute(detail?.disputes);
      const frozen = Number(orderEntity.frozenAmount ?? item.frozenAmount ?? 0);
      const totalAmt = Number(orderEntity.totalAmount ?? item.totalAmount ?? 0);
      const money = frozen > 0 ? frozen : totalAmt;

      return {
        disputeId: d ? `DSP-${d.id}` : `ORD-${item.id}`,
        orderRecordId: item.id,
        orderId: orderEntity.orderNo ?? item.orderNo,
        orderStatus: orderEntity.status ?? item.status,
        amount: money,
        frozenAmount: money,
        initiatorRole: d?.complainantRole === 2 ? 'seller' : 'buyer',
        initiatorName: d
          ? (d.complainantRole === 1 ? orderEntity.buyerNickname : orderEntity.sellerNickname)
          : '—',
        defendantName: d
          ? (d.complainantRole === 1 ? orderEntity.sellerNickname : orderEntity.buyerNickname)
          : '—',
        buyer: orderEntity.buyerNickname ?? item.buyerNickname,
        seller: orderEntity.sellerNickname ?? item.sellerNickname,
        typeStr: mapDisputeType(item.disputeType),
        reason: d?.reason || '—',
        evidence: d?.evidenceImages ? String(d.evidenceImages).split(',').filter(Boolean) : [],
        counterEvidence: false,
        counterReason: '',
        status: mapDisputeStatus(d?.status ?? item.disputeStatus),
        createTime: d?.createTime ?? item.createTime,
        resolveRemark: d?.remark || '',
      };
    });
  } catch (error) {
    console.error('加载纠纷数据失败:', error);
    ElMessage.error('加载数据失败');
  } finally {
    loading.value = false;
  }
};

// 纠纷类型映射
const mapDisputeType = (type) => {
  const map = { 1: '密码错误', 2: '账号被顶', 3: '资产被毁', 4: '描述不符' };
  return map[type] || '未知类型';
};

// 与 HxlOrderDispute.status 一致：1待处理 2处理中 3已完结 4已驳回
const mapDisputeStatus = (status) => {
  const n = Number(status);
  if (n === 1) return 'pending';
  if (n === 2) return 'processing';
  if (n === 3) return 'resolved';
  if (n === 4) return 'rejected';
  return 'pending';
};

const drawerVisible = ref(false);
const currentCase = ref(null);
const arbitrationForm = reactive({ result: 'refund', remark: '' });

const handleSearch = () => {
  page.current = 1;
  loadDisputeData();
};

const openArbitration = (row) => {
  currentCase.value = row;
  arbitrationForm.result = 'refund';
  arbitrationForm.remark = '';
  drawerVisible.value = true;
};

const submitArbitration = async () => {
  if (!arbitrationForm.remark) {
    ElMessage.error('请填写判决说明！');
    return;
  }

  const actionText = arbitrationForm.result === 'refund' ? '全额退款给买家' :
                     (arbitrationForm.result === 'pay' ? '打款给卖家' : '资金各退一半');

  try {
    await ElMessageBox.confirm(
      `您将作出的判决是：【${actionText}】，资金将立即清算且不可撤销。确认执行吗？`,
      '落槌 - 确认判决',
      { confirmButtonText: '确认执行', cancelButtonText: '重新考虑', type: 'warning' }
    );

    const frozen = Number(currentCase.value.frozenAmount ?? currentCase.value.amount) || 0;
    if (frozen <= 0) {
      ElMessage.error('冻结金额为 0，无法仲裁划扣（请确认订单已支付且未完成结算）');
      return;
    }
    if (Number(currentCase.value.orderStatus) !== 2) {
      ElMessage.warning('后端要求订单状态为「已完成」方可仲裁；请先让租客确认完成订单。');
      return;
    }

    const fmt = (n) => Number(Number(n).toFixed(2));
    let arbitrationData = {
      remark: arbitrationForm.remark,
    };

    // OrderArbitrationResultEnum：1全额退买家 3全释放卖家 4自定义分配
    if (arbitrationForm.result === 'refund') {
      arbitrationData.arbitrationResultType = 1;
      arbitrationData.buyerRefundAmount = fmt(frozen);
      arbitrationData.sellerReleaseAmount = 0;
    } else if (arbitrationForm.result === 'pay') {
      arbitrationData.arbitrationResultType = 3;
      arbitrationData.buyerRefundAmount = 0;
      arbitrationData.sellerReleaseAmount = fmt(frozen);
    } else {
      arbitrationData.arbitrationResultType = 4;
      const half = fmt(frozen / 2);
      arbitrationData.buyerRefundAmount = half;
      arbitrationData.sellerReleaseAmount = fmt(frozen - half);
    }

    const oid = currentCase.value.orderRecordId;
    if (oid == null) {
      ElMessage.error('缺少订单主键 ID，无法提交仲裁');
      return;
    }
    await arbitrateOrder(oid, arbitrationData);

    // 更新本地状态
    currentCase.value.status = 'resolved';
    currentCase.value.resolveRemark = arbitrationForm.remark;
    drawerVisible.value = false;
    ElMessage.success('法槌落下！判决已执行，资金已清算完毕。');

    // 刷新列表数据
    loadDisputeData();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('执行仲裁失败:', error);
      const msg = error?.message || (typeof error === 'string' ? error : '') || '仲裁操作失败'
      ElMessage.error(msg);
    }
  }
};

const handlePageChange = (newPage) => {
  page.current = newPage;
  loadDisputeData();
};

onMounted(() => {
  loadDisputeData();
});
</script>

<style scoped>
.dispute-container { display: flex; flex-direction: column; gap: 15px; }
.filter-card, .table-card { border-radius: 8px; }

.fw-bold { font-weight: bold; }
.danger-text { color: #f56c6c; font-weight: bold; }
.text-muted { color: #909399; font-style: italic; }

.user-name { font-size: 12px; color: #606266; margin-top: 4px; }
.dispute-reason { display: flex; align-items: flex-start; gap: 8px; }
.reason-text { font-size: 13px; color: #303133; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }

/* 抽屉内样式 */
.mb-20 { margin-bottom: 20px; }
.section-title { font-size: 16px; font-weight: bold; color: #303133; margin-bottom: 15px; border-bottom: 1px solid #ebeef5; padding-bottom: 8px; }

/* 举证擂台样式 */
.evidence-arena { display: flex; flex-direction: column; gap: 15px; margin-bottom: 20px; }
.evidence-box { border: 1px solid #ebeef5; border-radius: 8px; overflow: hidden; }
.box-header { padding: 10px 15px; background: #fafafa; border-bottom: 1px solid #ebeef5; display: flex; justify-content: space-between; align-items: center; }
.box-header .time { font-size: 12px; color: #909399; }
.box-body { padding: 15px; background: #fff; }
.box-body .desc { font-size: 14px; color: #303133; line-height: 1.6; margin-bottom: 12px; }

.evidence-imgs { display: flex; gap: 10px; flex-wrap: wrap; }
.ev-img { width: 120px; height: 80px; border-radius: 4px; border: 1px solid #dcdfe6; cursor: pointer; }

.plaintiff { border-left: 4px solid #f56c6c; }
.defendant { border-left: 4px solid #909399; }

/* 判决台 */
.judge-panel { background: #fdf6ec; padding: 20px; border-radius: 8px; border: 1px solid #faecd8; }
.judge-form { margin-top: 15px; }
</style>