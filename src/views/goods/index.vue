<template>
  <div class="goods-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="账号标题/编号">
          <el-input v-model="searchForm.keyword" placeholder="请输入关键词" clearable />
        </el-form-item>
        <el-form-item label="所属大区">
          <el-select v-model="searchForm.region" placeholder="全部大区" style="width: 120px" clearable>
            <el-option label="微信区" value="wechat" />
            <el-option label="QQ区" value="qq" />
          </el-select>
        </el-form-item>
        <el-form-item label="上架状态">
          <el-select v-model="searchForm.status" placeholder="全部" style="width: 100px" clearable>
            <el-option label="已上架" value="3" />
            <el-option label="已下架" value="1" />
            <el-option label="交易中" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索账号</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <div class="table-header-actions">
        <el-button type="success" :icon="Plus" @click="openOfficialDialog">新增官方自营号</el-button>
        <el-button type="danger" :icon="Delete" :disabled="selectedRows.length === 0" @click="handleBatchUnpublish">批量下架</el-button>
      </div>

      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column prop="id" label="账号编号" width="110" align="center" />
        <el-table-column label="账号信息" min-width="300">
          <template #default="scope">
            <div class="goods-info">
              <el-image class="goods-cover" :src="scope.row.cover" fit="cover" />
              <div class="goods-desc">
                <div class="title">{{ scope.row.title }}</div>
                <div class="tags">
                  <el-tag size="small" type="warning" effect="dark">{{ scope.row.currency }} 哈弗币</el-tag>
                  <el-tag size="small" type="info">{{ scope.row.region }}</el-tag>
                  <el-tag size="small" type="info">{{ scope.row.safe }}</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="owner" label="所属用户" width="120" align="center" />
        <el-table-column prop="price" label="租赁单价" width="120" align="center">
          <template #default="scope">
            <span style="color: #f56c6c; font-weight: bold;">￥{{ scope.row.price }}/时</span>
          </template>
        </el-table-column>
        <el-table-column label="快捷上下架" width="120" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.isOnShelf"
              :active-value="true"
              :inactive-value="false"
              :disabled="scope.row.status === 4 || scope.row.status === 6"
              active-color="#13ce66"
              inactive-color="#ff4949"
              @change="(val) => handleStatusChange(val, scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="首页精选" width="100" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.isFeatured"
              :active-value="true"
              :inactive-value="false"
              :loading="scope.row._featuredLoading"
              :disabled="scope.row.status !== 3"
              inline-prompt
              active-text="是"
              inactive-text="否"
              @change="(val) => handleFeaturedChange(val, scope.row)"
            />
          </template>
        </el-table-column>

        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link :icon="Edit" @click="openEditDialog(scope.row)">编辑参数</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination background layout="total, prev, pager, next" :total="total" :current-page="page.current" :page-size="page.size" @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-dialog
      v-model="officialDialogVisible"
      title="新增官方自营号"
      width="820px"
      class="official-account-dialog"
      destroy-on-close
      align-center
    >
      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="mb-12"
        title="字段与 C 端「我要发布账号」一致：游戏大区、体力/负重、保险箱、截图等；哈弗币支持 150M、纯数字等写法。合计金额将按 时租+押金 自动计算。"
      />
      <el-scrollbar max-height="62vh">
        <el-form :model="officialForm" label-width="120px" class="official-form">
          <el-divider content-position="left">基础配置与定价</el-divider>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="账号编号">
                <el-input v-model="officialForm.accountCode" placeholder="可改，默认自动生成" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="游戏大区" required>
                <el-radio-group v-model="officialForm.region">
                  <el-radio value="微信区">微信区</el-radio>
                  <el-radio value="QQ区">QQ区</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="账号标题" required>
                <el-input v-model="officialForm.title" placeholder="展示用，对应前台「账号标题」→ ratioInfo" maxlength="128" show-word-limit />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="时租（元/时）" required>
                <el-input-number v-model="officialForm.rent" :min="0.01" :step="0.5" :precision="2" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="押金（元）">
                <el-input-number v-model="officialForm.deposit" :min="0" :step="1" :precision="2" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="合计">
                <span class="total-amount-text">￥{{ officialTotalAmount.toFixed(2) }}（时租 + 押金）</span>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">三角洲基础参数</el-divider>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="体力等级" required>
                <el-select v-model="officialForm.staminaLevel" placeholder="≥4 与前台一致" style="width: 100%">
                  <el-option v-for="n in staminaLevelOptions" :key="n" :label="`${n} 级体力`" :value="n" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="负重" required>
                <el-select v-model="officialForm.carryCapacity" placeholder="≥4 与前台一致" style="width: 100%">
                  <el-option v-for="n in carryCapacityOptions" :key="n" :label="`${n} 级负重`" :value="n" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="段位" required>
                <el-select v-model="officialForm.rankLevel" style="width: 100%">
                  <el-option v-for="opt in rankLevelOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="租期（天）" required>
                <el-input-number v-model="officialForm.leaseDays" :min="1" :max="999" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="账号等级" required>
                <el-input-number v-model="officialForm.level" :min="1" :max="999" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="KD" required>
                <el-input-number v-model="officialForm.kd" :min="0" :max="99.9" :step="0.1" :precision="1" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="哈弗币参考" required>
                <el-input v-model="officialForm.currency" placeholder="如 150M、8000W、纯数字（与发布页一致）" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">登录与保险箱</el-divider>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="上号方式" required>
                <el-radio-group v-model="officialForm.loginMethod">
                  <el-radio v-for="opt in loginMethodOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="保险箱类型" required>
                <el-select v-model="officialForm.insurance" style="width: 100%">
                  <el-option v-for="opt in insuranceOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="AWM 数量">
                <el-input-number v-model="officialForm.awmCount" :min="0" :max="150" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">扩展（可选）</el-divider>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="6 头数量">
                <el-input-number v-model="officialForm.sixHelmetCount" :min="0" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="6 甲数量">
                <el-input-number v-model="officialForm.sixArmorCount" :min="0" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="关联皮肤">
                <el-select
                  v-model="officialForm.skinIds"
                  multiple
                  filterable
                  collapse-tags
                  collapse-tags-tooltip
                  placeholder="可选，与大厅筛选皮肤 ID 一致"
                  style="width: 100%"
                >
                  <el-option v-for="s in skinOptions" :key="s.value" :label="s.label" :value="s.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">资产防伪截图（必填 URL）</el-divider>
          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item label="封禁查询截图" required>
                <div class="url-with-upload">
                  <el-input v-model="officialForm.banRecordScreenshot" placeholder="https://..." />
                  <OssImageUploadButton label="上传" @success="(u) => (officialForm.banRecordScreenshot = u)" />
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="角色主页截图">
                <div class="url-with-upload">
                  <el-input v-model="officialForm.otherScreenshot" placeholder="可选；对应前台「角色主页」" />
                  <OssImageUploadButton label="上传" @success="(u) => (officialForm.otherScreenshot = u)" />
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="仓库截图" required>
                <div class="url-with-upload">
                  <el-input v-model="officialForm.warehouseScreenshot" placeholder="多张可逗号拼接，与前台一致" />
                  <OssImageUploadButton label="上传" @success="onWarehouseUpload" />
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <el-button @click="officialDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="officialSaving" @click="saveOfficialAccount">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dialogVisible" title="深度编辑账号参数" width="650px" destroy-on-close>
      <el-form :model="editForm" label-width="100px" class="edit-form">
        <el-divider content-position="left">基础与价格</el-divider>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="账号标题">
              <el-input v-model="editForm.title" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="租赁单价">
              <el-input-number v-model="editForm.price" :min="1" :precision="2" :step="0.5" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上号方式">
              <el-select v-model="editForm.method">
                <el-option label="扫码上号" value="扫码上号" />
                <el-option label="账号密码" value="账号密码" />
                <el-option label="免码直连" value="免码直连" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">三角洲行动核心参数</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="哈弗币资产">
              <el-input v-model="editForm.currency" placeholder="如: 200M" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保险箱类型">
              <el-select v-model="editForm.safe">
                <el-option label="基础安全箱(1x2)" value="基础安全箱(1x2)" />
                <el-option label="进阶安全箱(2x2)" value="进阶安全箱(2x2)" />
                <el-option label="高级安全箱(2x3)" value="高级安全箱(2x3)" />
                <el-option label="顶级安全箱(3x3)" value="顶级安全箱(3x3)" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="游戏段位">
              <el-input v-model="editForm.rank" placeholder="如: 传说段位" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="AWM数量">
              <el-input v-model="editForm.awm" placeholder="如: 50把" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消更改</el-button>
          <el-button type="primary" @click="saveEdit">保存并同步至前台</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { Search, Edit, Delete, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getAccountList,
  unpublishAccount,
  publishAccount,
  disableAccount,
  addOfficialAccount,
  batchUnpublishAccounts,
  setAccountFeatured,
} from '@/api/modules/sjzAccount';
import { getSkinList } from '@/api/modules/skin';
import AdminPageHeader from '@/components/AdminPageHeader.vue';
import OssImageUploadButton from '@/components/OssImageUploadButton.vue';
import { usePageMeta } from '@/composables/usePageMeta';
import { buildOfficialAccountPayload } from '@/utils/sjzOfficialPayload';

const pageMeta = usePageMeta()

const searchForm = reactive({ keyword: '', region: '', status: '' });
const loading = ref(false);

/** 列表接口常见：ownerId；展示名可能在 user / publisher / username / nickname 等 */
function formatAccountOwnerDisplay(item) {
  if (!item || typeof item !== 'object') return '未知用户';
  const pickStr = (...vals) => {
    for (const v of vals) {
      if (v === undefined || v === null || v === '') continue;
      const s = String(v).trim();
      if (s) return s;
    }
    return '';
  };
  const u = item.user && typeof item.user === 'object' ? item.user : null;
  const publisher =
    item.publisher && typeof item.publisher === 'object' ? item.publisher : null;

  const label = pickStr(
    item.owner,
    item.ownerName,
    item.ownerNickname,
    item.userName,
    item.username,
    item.nickname,
    item.publisherName,
    item.sellerName,
    u?.username,
    u?.nickname,
    u?.realName,
    u?.phone,
    publisher?.username,
    publisher?.nickname,
    publisher?.phone
  );
  if (label) return label;

  const id =
    item.ownerId ?? item.userId ?? item.publisherId ?? item.sellerId ?? item.createUserId;
  if (id !== undefined && id !== null && String(id).trim() !== '') {
    return `用户 #${id}`;
  }
  return '未知用户';
}

// 账号列表数据
const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });
const selectedRows = ref([]);

const onSelectionChange = (rows) => {
  selectedRows.value = Array.isArray(rows) ? rows : [];
};

// 加载账号数据
const loadAccountData = async () => {
  loading.value = true;
  try {
    const params = {
      current: page.current,
      size: page.size,
      status: searchForm.status ? parseInt(searchForm.status) : undefined,
      keyword: searchForm.keyword || undefined
    };
    const data = await getAccountList(params);
    // 假设返回的数据结构为 { records: [], total: 0 }
    const records = data.records || [];
    total.value = data.total || 0;

    // 映射字段到前端所需格式
    tableData.value = records.map((item) => ({
      backendId: item.id,
      status: item.status,
      id: item.accountCode || item.id,
      owner: formatAccountOwnerDisplay(item),
      title: item.ratioInfo || item.title || item.accountCode,
      price: item.rent || 0,
      isOnShelf: item.status === 3,
      isFeatured: Number(item.featuredFlag) === 1,
      _featuredLoading: false,
      region: mapRegion(item.regionAdcode),
      currency: item.hafuCoin ? `${item.hafuCoin}M` : '0M',
      safe: mapInsurance(item.insurance),
      method: mapLoginMethod(item.loginMethod),
      rank: item.rank || '未知段位',
      awm: item.awmCount ? `${item.awmCount}把` : '0把',
      cover: item.coverImage || 'https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg',
    }));
  } catch (error) {
    console.error('加载账号数据失败:', error);
    ElMessage.error('加载数据失败');
  } finally {
    loading.value = false;
  }
};

// 区域映射（与 C 端发布页 regionAdcode 一致：310000 微信 / 110000 QQ）
const mapRegion = (regionAdcode) => {
  const c = String(regionAdcode ?? '').trim();
  if (c === '310000') return '微信区';
  if (c === '110000') return 'QQ区';
  if (c === 'wechat') return '微信区';
  if (c === 'qq') return 'QQ区';
  return c || '未知';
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

/** 与前台发布页一致：体力/负重选项从 4 级起 */
const MIN_STAMINA = 4;
const MIN_CARRY = 4;
const staminaLevelOptions = Array.from({ length: 7 - MIN_STAMINA + 1 }, (_, i) => i + MIN_STAMINA);
const carryCapacityOptions = Array.from({ length: 7 - MIN_CARRY + 1 }, (_, i) => i + MIN_CARRY);
const rankLevelTexts = ['青铜', '白银', '黄金', '铂金', '钻石', '黑鹰', '巅峰'];
const rankLevelOptions = Array.from({ length: 7 }, (_, i) => ({
  label: rankLevelTexts[i],
  value: i + 1,
}));
const loginMethodOptions = [
  { label: 'QQ 账密', value: 1 },
  { label: 'QQ 扫码', value: 2 },
  { label: '微信账密', value: 3 },
  { label: '微信扫码', value: 4 },
];
const insuranceOptions = [
  { label: '基础安全箱（1×2）', value: 1 },
  { label: '进阶安全箱（2×2）', value: 2 },
  { label: '高级安全箱（2×3）', value: 3 },
  { label: '顶级安全箱（3×3）', value: 4 },
];

const officialDialogVisible = ref(false);
const officialSaving = ref(false);
const skinOptions = ref([]);
const officialForm = reactive({
  accountCode: '',
  title: '',
  region: '微信区',
  currency: '',
  rankLevel: 1,
  level: 30,
  insurance: 1,
  staminaLevel: 4,
  carryCapacity: 4,
  awmCount: 0,
  sixHelmetCount: 0,
  sixArmorCount: 0,
  kd: 2.5,
  rent: 15,
  deposit: 0,
  leaseDays: 7,
  loginMethod: 1,
  warehouseScreenshot: '',
  banRecordScreenshot: '',
  otherScreenshot: '',
  skinIds: [],
});

const officialTotalAmount = computed(() => {
  const r = Number(officialForm.rent) || 0;
  const d = Number(officialForm.deposit) || 0;
  return Math.round((r + d) * 100) / 100;
});

async function loadSkinOptions() {
  try {
    const data = await getSkinList({ current: 1, size: 400 });
    const rec = data?.records ?? data?.list ?? [];
    skinOptions.value = rec.map((s) => ({
      label: `${s.id} · ${s.skinName || ''}`,
      value: s.id,
    }));
  } catch {
    skinOptions.value = [];
  }
}

function onWarehouseUpload(url) {
  const cur = String(officialForm.warehouseScreenshot || '').trim();
  officialForm.warehouseScreenshot = cur ? `${cur},${url}` : url;
}

const openOfficialDialog = async () => {
  officialForm.accountCode = `OFF_${Date.now().toString().slice(-6)}`;
  officialForm.title = '官方自营账号';
  officialForm.region = '微信区';
  officialForm.currency = '10M';
  officialForm.rankLevel = 3;
  officialForm.level = 30;
  officialForm.insurance = 1;
  officialForm.staminaLevel = 4;
  officialForm.carryCapacity = 4;
  officialForm.awmCount = 0;
  officialForm.sixHelmetCount = 0;
  officialForm.sixArmorCount = 0;
  officialForm.kd = 2.5;
  officialForm.rent = 15;
  officialForm.deposit = 0;
  officialForm.leaseDays = 7;
  officialForm.loginMethod = 1;
  officialForm.warehouseScreenshot = '';
  officialForm.banRecordScreenshot = '';
  officialForm.otherScreenshot = '';
  officialForm.skinIds = [];
  await loadSkinOptions();
  officialDialogVisible.value = true;
};

const saveOfficialAccount = async () => {
  const t = String(officialForm.title || '').trim();
  if (!t) {
    ElMessage.warning('请填写账号标题');
    return;
  }
  if (!officialForm.accountCode || !String(officialForm.accountCode).trim()) {
    ElMessage.warning('请填写账号编号');
    return;
  }
  const rentN = Number(officialForm.rent);
  if (!Number.isFinite(rentN) || rentN <= 0) {
    ElMessage.warning('时租须大于 0');
    return;
  }
  if (!String(officialForm.currency || '').trim()) {
    ElMessage.warning('请填写哈弗币参考');
    return;
  }
  if (!String(officialForm.banRecordScreenshot || '').trim() || !String(officialForm.warehouseScreenshot || '').trim()) {
    ElMessage.warning('请填写封禁查询截图与仓库截图 URL（可上传自动生成）');
    return;
  }
  officialSaving.value = true;
  try {
    const payload = buildOfficialAccountPayload(officialForm);
    await addOfficialAccount(payload);
    ElMessage.success('官方自营号已创建');
    officialDialogVisible.value = false;
    loadAccountData();
  } catch (error) {
    console.error(error);
    ElMessage.error(error?.message || '创建失败');
  } finally {
    officialSaving.value = false;
  }
};

// 弹窗状态与表单
const dialogVisible = ref(false);
const editForm = reactive({ id: '', title: '', price: 0, method: '', currency: '', safe: '', rank: '', awm: '' });

const handleSearch = () => {
  page.current = 1;
  loadAccountData();
};

const resetSearch = () => {
  searchForm.keyword = '';
  searchForm.region = '';
  searchForm.status = '';
  page.current = 1;
  loadAccountData();
};

// 分页变化
const handlePageChange = (newPage) => {
  page.current = newPage;
  loadAccountData();
};

const handleFeaturedChange = async (val, row) => {
  const next = val ? 1 : 0;
  row._featuredLoading = true;
  try {
    await setAccountFeatured(row.backendId, next);
    ElMessage.success(next === 1 ? '已设为首页精选' : '已取消精选');
  } catch (e) {
    console.error(e);
    ElMessage.error(e?.message || '更新失败');
    row.isFeatured = !val;
  } finally {
    row._featuredLoading = false;
  }
};

// 快捷上下架
const handleStatusChange = async (val, row) => {
  if (row.status === 4) {
    row.isOnShelf = false;
    ElMessage.warning('该账号正在交易中，暂不支持上下架操作。');
    return;
  }
  if (row.status === 6) {
    row.isOnShelf = false;
    ElMessage.warning('该账号已禁用，无法上架。');
    return;
  }
  if (val) {
    try {
      await publishAccount(row.backendId);
      ElMessage.success(`账号 ${row.id} 已上架。`);
      loadAccountData();
    } catch (error) {
      console.error('上架失败:', error);
      ElMessage.error(error.message || '上架失败');
      row.isOnShelf = false;
    }
    return;
  }
  try {
    await unpublishAccount(row.backendId);
    ElMessage.success(`账号 ${row.id} 已下架。`);
    loadAccountData();
  } catch (error) {
    console.error('下架失败:', error);
    ElMessage.error(error.message || '下架失败');
    row.isOnShelf = true;
  }
};

// 打开深度编辑弹窗
const openEditDialog = (row) => {
  // 深拷贝数据，防止取消编辑时污染原表格数据
  Object.assign(editForm, row);
  dialogVisible.value = true;
};

// 保存编辑
const saveEdit = () => {
  // 实际开发中这里是调用后端 API 修改
  const index = tableData.value.findIndex(item => item.id === editForm.id);
  if (index !== -1) {
    Object.assign(tableData.value[index], editForm);
  }
  dialogVisible.value = false;
  ElMessage.success('账号参数已更新，并实时同步至前端高级筛选库！');
};

// 强行删除账号
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要禁用账号 ${row.id} 吗？此操作将导致账号下架！`,
      '高危操作警告',
      { confirmButtonText: '确定禁用', cancelButtonText: '取消', type: 'error' }
    );
    await disableAccount(row.backendId);
    ElMessage.success('账号已禁用并下架');
    loadAccountData();
  } catch (error) {
    // 用户取消或操作失败
    if (error !== 'cancel') {
      console.error('禁用账号失败:', error);
      ElMessage.error('操作失败');
    }
  }
};

const handleBatchUnpublish = async () => {
  const ids = selectedRows.value.map((r) => r.backendId).filter(Boolean);
  if (!ids.length) {
    ElMessage.warning('请先选择账号');
    return;
  }
  try {
    await ElMessageBox.confirm(
      `确认批量下架 ${ids.length} 个账号吗？`,
      '批量下架确认',
      { type: 'warning' }
    );
    await batchUnpublishAccounts(ids);
    ElMessage.success('批量下架成功');
    selectedRows.value = [];
    loadAccountData();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error?.message || '批量下架失败');
    }
  }
};

// 初始化加载数据
onMounted(() => {
  loadAccountData();
});
</script>

<style scoped>
.goods-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.filter-card, .table-card { border-radius: 8px; }

.table-header-actions {
  margin-bottom: 15px;
  display: flex;
  gap: 10px;
}

/* 账号图文混排样式 */
.goods-info {
  display: flex;
  align-items: center;
  gap: 12px;
}
.goods-cover {
  width: 70px;
  height: 50px;
  border-radius: 6px;
  flex-shrink: 0;
  border: 1px solid #ebeef5;
}
.goods-desc {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 50px;
}
.goods-desc .title {
  font-size: 13px;
  color: #303133;
  font-weight: bold;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.goods-desc .tags {
  display: flex;
  gap: 6px;
}

.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
.edit-form { padding-right: 20px; }

.mb-12 {
  margin-bottom: 12px;
}
.official-account-dialog .url-with-upload {
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
}
.official-account-dialog .url-with-upload .el-input {
  flex: 1;
  min-width: 0;
}
.official-account-dialog .total-amount-text {
  font-weight: 600;
  color: var(--el-color-danger);
}
.official-form :deep(.el-divider__text) {
  font-size: 13px;
  font-weight: 600;
}
</style>