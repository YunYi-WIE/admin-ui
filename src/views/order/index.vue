<template>
  <div class="order-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="订单编号">
          <el-input v-model="searchForm.orderId" placeholder="请输入订单号" clearable />
        </el-form-item>
        <el-form-item label="买家昵称">
          <el-input v-model="searchForm.buyerNickname" placeholder="买家昵称模糊" clearable />
        </el-form-item>
        <el-form-item label="卖家昵称">
          <el-input v-model="searchForm.sellerNickname" placeholder="卖家昵称模糊" clearable />
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" style="width: 140px" clearable>
            <el-option label="待支付" value="pending" />
            <el-option label="租赁中" value="active" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="纠纷/申诉" value="dispute" />
          </el-select>
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索订单</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="orderId" label="订单编号" width="160" align="center">
          <template #default="scope">
            <span class="order-no">{{ scope.row.orderId }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="租赁商品信息" min-width="280">
          <template #default="scope">
            <div class="goods-info">
              <el-image class="goods-cover" :src="scope.row.cover" fit="cover" />
              <div class="goods-desc">
                <div class="title">{{ scope.row.title }}</div>
                <div class="tags">
                  <el-tag size="small" type="info">{{ scope.row.method }}</el-tag>
                  <el-tag size="small" type="warning" plain>{{ scope.row.currency }}</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="交易双方" width="140" align="center">
          <template #default="scope">
            <div class="trade-users">
              <div class="buyer">买家: <span class="highlight">{{ scope.row.buyer }}</span></div>
              <div class="seller">卖家: <span>{{ scope.row.seller }}</span></div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="金额与时长" width="130" align="center">
          <template #default="scope">
            <div class="amount-info">
              <div class="total">￥{{ scope.row.totalAmount }}</div>
              <div class="duration">{{ scope.row.price }}/时 × {{ scope.row.hours }}小时</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单状态" width="120" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'pending'" type="warning">待支付</el-tag>
            <el-tag v-else-if="scope.row.status === 'active'" type="primary">租赁中</el-tag>
            <el-tag v-else-if="scope.row.status === 'completed'" type="success">已完成</el-tag>
            <el-tag v-else-if="scope.row.status === 'cancelled'" type="info">已取消</el-tag>
            <el-tag v-else-if="scope.row.status === 'dispute'" type="danger">纠纷/仲裁</el-tag>
            <el-tag v-else type="info">未知</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="下单时间" width="160" align="center" />

        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link :icon="View" @click="viewOrderDetails(scope.row)">详情追踪</el-button>
            <el-button
              v-if="scope.row.status === 'dispute' || scope.row.hasDispute"
              type="danger"
              link
              style="margin-left: 8px;"
              @click="goToDispute"
            >
              仲裁中心
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination background layout="total, sizes, prev, pager, next, jumper" :total="total" :current-page="page.current" :page-size="page.size" @current-change="handlePageChange" @size-change="handleSizeChange" />
      </div>
    </el-card>

    <el-drawer v-model="drawerVisible" title="订单详情追踪" size="45%" destroy-on-close>
      <div v-if="currentOrder" class="drawer-content">
        <el-descriptions title="交易明细" :column="2" border class="mb-20">
          <el-descriptions-item label="订单编号">{{ currentOrder.orderId }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentOrder.createTime }}</el-descriptions-item>
          <el-descriptions-item label="租客 (买家)">{{ currentOrder.buyer }}</el-descriptions-item>
          <el-descriptions-item label="号主 (卖家)">{{ currentOrder.seller }}</el-descriptions-item>
          <el-descriptions-item label="租赁时长">{{ currentOrder.hours }} 小时</el-descriptions-item>
          <el-descriptions-item label="实付金额">
            <span style="color: #f56c6c; font-weight: bold; font-size: 16px;">￥{{ currentOrder.totalAmount }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <div class="section-title">租赁账号快照</div>
        <el-card shadow="never" class="mb-20 bg-gray">
          <div class="goods-info">
            <el-image class="goods-cover" :src="currentOrder.cover" fit="cover" />
            <div class="goods-desc">
              <div class="title">{{ currentOrder.title }}</div>
              <div class="tags" style="margin-top: 8px;">
                <el-tag size="small">{{ currentOrder.region }}</el-tag>
                <el-tag size="small" type="warning" plain>{{ currentOrder.currency }}</el-tag>
                <el-tag size="small" type="success" plain>{{ currentOrder.safe }}</el-tag>
              </div>
            </div>
          </div>
        </el-card>

        <div class="section-title">订单流转记录</div>
        <el-timeline style="padding-left: 10px;">
          <el-timeline-item
            v-for="(activity, index) in currentOrder.timeline"
            :key="index"
            :type="activity.type"
            :color="activity.color"
            :timestamp="activity.time"
          >
            {{ activity.content }}
          </el-timeline-item>
        </el-timeline>
      </div>
      
      <template #footer>
        <el-button @click="drawerVisible = false">关闭窗口</el-button>
        <el-button v-if="currentOrder?.status === 'dispute'" type="danger" @click="goToDispute">前往仲裁中心处理</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { Search, View } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { getOrderList } from '@/api/modules/order';
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()
const router = useRouter();
const searchForm = reactive({
  orderId: '',
  buyerNickname: '',
  sellerNickname: '',
  status: '',
  dateRange: []
});
const loading = ref(false);

// 订单数据
const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });

/** 兼容 MyBatis-Page / 各类后端：`records|list|rows`、`total`、或直接返回数组 */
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
  let total = raw.total ?? nested.total ?? raw.totalRow ?? nested.totalRow
  if (total == null && raw.pages != null && raw.size != null) {
    total = Number(raw.pages) * Number(raw.size)
  }
  if (total == null) total = records.length
  return { records: Array.isArray(records) ? records : [], total: Number(total) || 0 }
}

// 加载订单数据
const loadOrderData = async () => {
  loading.value = true;
  try {
    const params = {
      current: page.current,
      size: page.size,
      orderNo: searchForm.orderId?.trim() || undefined,
      buyerNickname: searchForm.buyerNickname?.trim() || undefined,
      sellerNickname: searchForm.sellerNickname?.trim() || undefined,
      startTime: searchForm.dateRange?.[0] ? new Date(searchForm.dateRange[0]).toISOString() : undefined,
      endTime: searchForm.dateRange?.[1] ? new Date(searchForm.dateRange[1]).toISOString() : undefined
    }
    if (searchForm.status === 'dispute') {
      params.hasDispute = 1
    } else {
      const st = mapStatusToApi(searchForm.status)
      if (st !== undefined) params.status = st
    }
    const data = await getOrderList(params);
    const { records, total: t } = normalizeOrderPagePayload(data);
    total.value = t;

    // 映射字段到前端所需格式（兼容多种后端字段名）
    tableData.value = records.map((item) => {
      const hasDispute = !!(
        item.disputeId != null ||
        item.hasDispute === true ||
        item.hasDispute === 1 ||
        (Number(item.disputeStatus) > 0 && Number(item.disputeStatus) < 9)
      )
      let status = mapStatusFromApi(item.status)
      if (hasDispute) status = 'dispute'
      return {
        orderRecordId: item.id,
        orderId: item.orderNo ?? item.orderNumber ?? item.sn ?? item.id,
        title:
          item.accountTitle ??
          item.goodsTitle ??
          item.title ??
          item.accountCode ??
          '—',
        cover:
          item.coverImage ??
          item.coverUrl ??
          item.image ??
          'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
        method: mapLoginMethod(item.loginMethod),
        currency: item.hafuCoin != null ? `${item.hafuCoin}M` : item.currency ?? '—',
        region: mapRegion(item.region),
        safe: mapInsurance(item.insurance),
        buyer: item.buyerNickname ?? item.buyerName ?? '—',
        seller: item.sellerNickname ?? item.sellerName ?? '—',
        price: item.unitPrice ?? item.price ?? item.rent ?? 0,
        hours: item.rentHours ?? item.leaseHours ?? item.hours ?? 0,
        totalAmount: item.totalAmount ?? item.payAmount ?? item.amount ?? 0,
        status,
        hasDispute,
        createTime: item.createTime ?? item.createdAt ?? item.orderTime ?? '',
        timeline: generateTimeline(item)
      }
    })
  } catch (error) {
    console.error('加载订单数据失败:', error);
    ElMessage.error('加载数据失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadOrderData();
});

/** 与 zuhaowaibao OrderStatusEnum 一致：0待支付 1租赁中 2已完成 3已取消；纠纷单用 hasDispute=1 */
const mapStatusToApi = (status) => {
  const map = {
    pending: 0,
    active: 1,
    completed: 2,
    cancelled: 3
  }
  return map[status]
}

const mapStatusFromApi = (status) => {
  const n = Number(status)
  const map = {
    0: 'pending',
    1: 'active',
    2: 'completed',
    3: 'cancelled'
  }
  return map[n] ?? 'pending'
}

// 区域映射
const mapRegion = (region) => {
  if (region === 'wechat') return '微信区';
  if (region === 'qq') return 'QQ区';
  return region || '未知';
};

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

// 生成时间线
const generateTimeline = (order) => {
  const timeline = [];
  if (order.createTime) {
    timeline.push({ content: '买家创建订单', time: order.createTime, type: 'info' });
  }
  if (order.payTime) {
    timeline.push({ content: '买家支付成功', time: order.payTime, type: 'success' });
  }
  if (order.startTime) {
    timeline.push({ content: '租赁开始', time: order.startTime, type: 'primary' });
  }
  if (
    order.disputeId != null ||
    order.hasDispute === true ||
    order.hasDispute === 1 ||
    (Number(order.disputeStatus) > 0 && Number(order.disputeStatus) < 9)
  ) {
    timeline.push({
      content: '【纠纷】投诉/仲裁处理中',
      time: order.disputeCreateTime || order.disputeTime || order.updateTime,
      color: '#F56C6C'
    });
  }
  if (order.endTime) {
    timeline.push({ content: '订单完成', time: order.endTime, color: '#67C23A' });
  }
  return timeline;
};

const drawerVisible = ref(false);
const currentOrder = ref(null);

const handleSearch = () => {
  page.current = 1;
  loadOrderData();
};

const resetSearch = () => {
  searchForm.orderId = '';
  searchForm.buyerNickname = '';
  searchForm.sellerNickname = '';
  searchForm.status = '';
  searchForm.dateRange = [];
  page.current = 1;
  loadOrderData();
};

const viewOrderDetails = (row) => {
  currentOrder.value = row;
  drawerVisible.value = true;
};

// 分页变化
const handlePageChange = (newPage) => {
  page.current = newPage;
  loadOrderData();
};

// 每页数量变化
const handleSizeChange = (newSize) => {
  page.size = newSize;
  page.current = 1;
  loadOrderData();
};

const goToDispute = () => {
  drawerVisible.value = false;
  router.push('/dispute'); // 跳转到纠纷处理中心
};
</script>

<style scoped>
.order-container { display: flex; flex-direction: column; gap: 15px; }
.filter-card, .table-card { border-radius: 8px; }

/* 订单号样式 */
.order-no { font-family: monospace; color: #606266; font-size: 13px; }

/* 图文混排租赁商品 */
.goods-info { display: flex; align-items: center; gap: 12px; }
.goods-cover { width: 64px; height: 64px; border-radius: 6px; flex-shrink: 0; border: 1px solid #ebeef5; }
.goods-desc { display: flex; flex-direction: column; justify-content: center; height: 64px; }
.goods-desc .title { font-size: 13px; color: #303133; font-weight: bold; margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.goods-desc .tags { display: flex; gap: 6px; }

/* 买卖双方 */
.trade-users { font-size: 12px; color: #606266; text-align: left; padding-left: 10px; }
.trade-users .buyer { margin-bottom: 6px; }
.trade-users .highlight { color: #409EFF; font-weight: bold; }

/* 金额与时长 */
.amount-info { text-align: center; }
.amount-info .total { color: #f56c6c; font-weight: bold; font-size: 14px; margin-bottom: 4px; }
.amount-info .duration { font-size: 12px; color: #909399; }

.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }

/* 抽屉样式 */
.mb-20 { margin-bottom: 20px; }
.bg-gray { background-color: #f8f9fa; border: none; }
.section-title { font-size: 15px; font-weight: bold; color: #303133; margin-bottom: 15px; border-left: 4px solid #409EFF; padding-left: 10px; }
</style>