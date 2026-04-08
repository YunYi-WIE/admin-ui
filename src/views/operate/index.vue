<template>
  <div class="operate-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />

    <el-tabs v-model="activeTab" class="op-tabs">
      <el-tab-pane label="轮播 Banner" name="banner">
        <el-card shadow="never" v-loading="bannerLoading">
          <template #header>
            <span>首页 / 运营位轮播</span>
            <el-button type="primary" size="small" style="float: right" @click="openBannerDialog()">新增</el-button>
          </template>
          <el-alert
            v-if="bannerError"
            type="warning"
            :title="bannerError"
            show-icon
            class="mb-12"
            :closable="false"
          />
          <el-table v-else :data="bannerList" border stripe empty-text="暂无数据或未开通接口">
            <el-table-column prop="id" label="ID" width="80" align="center" />
            <el-table-column prop="title" label="标题" min-width="140" show-overflow-tooltip />
            <el-table-column label="图片" width="120">
              <template #default="{ row }">
                <el-image
                  v-if="row.imageUrl"
                  :src="row.imageUrl"
                  style="width: 100px; height: 40px"
                  fit="cover"
                />
                <span v-else>—</span>
              </template>
            </el-table-column>
            <el-table-column prop="linkUrl" label="跳转链接" min-width="160" show-overflow-tooltip />
            <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '显示' : '隐藏' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="{ row }">
                <el-button size="small" link type="primary" @click="openBannerDialog(row)">编辑</el-button>
                <el-button size="small" link type="danger" @click="handleDeleteBanner(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="金刚区入口" name="nav">
        <el-card shadow="never" v-loading="navLoading">
          <template #header>
            <span>首页 / 金刚区</span>
            <el-button type="primary" size="small" style="float: right" @click="openNavDialog()">新增</el-button>
          </template>
          <el-alert v-if="navError" type="warning" :title="navError" show-icon :closable="false" class="mb-12" />
          <el-table v-else :data="navList" border stripe empty-text="暂无数据或未开通接口">
            <el-table-column prop="id" label="ID" width="80" align="center" />
            <el-table-column prop="name" label="名称" min-width="120" />
            <el-table-column label="图标预览" width="100" align="center">
              <template #default="{ row }">
                <div class="nav-king-preview" :style="{ background: previewNavBg(row.color) }" title="与 C 端金刚区一致">
                  <VanIcon :name="row.icon || 'question-o'" />
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="icon" label="图标名" width="130" show-overflow-tooltip />
            <el-table-column prop="path" label="跳转" min-width="160" show-overflow-tooltip />
            <el-table-column label="颜色" width="150">
              <template #default="{ row }">
                <div class="color-preview-cell">
                  <span class="color-swatch" :style="{ background: previewNavBg(row.color) }" />
                  <code class="color-hex">{{ row.color || '—' }}</code>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '显示' : '隐藏' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="{ row }">
                <el-button size="small" link type="primary" @click="openNavDialog(row)">编辑</el-button>
                <el-button size="small" link type="danger" @click="handleDeleteNav(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="首页排序" name="homeSort">
        <el-card shadow="never" v-loading="homeSortLoading">
          <template #header>
            <span>首页 / 列表排序 Tab</span>
            <el-button type="primary" size="small" style="float: right" @click="openHomeSortDialog()">新增</el-button>
          </template>
          <el-alert
            class="mb-12"
            type="info"
            :closable="false"
            show-icon
            title="与 C 端首页「账号列表」上方 Tab 对应；文案与排序类型、升降序均在后台配置。排序类型含「账号等级」等，方向选升序/降序即可。排序权重越大越靠前。"
          />
          <el-alert v-if="homeSortError" type="warning" :title="homeSortError" show-icon :closable="false" class="mb-12" />
          <el-table v-else :data="homeSortList" border stripe empty-text="暂无数据或未开通接口">
            <el-table-column prop="id" label="ID" width="80" align="center" />
            <el-table-column prop="title" label="Tab 文案" min-width="140" show-overflow-tooltip />
            <el-table-column label="排序类型" min-width="120" align="center">
              <template #default="{ row }">
                {{ sortTypeLabel(row.sortType) }}
              </template>
            </el-table-column>
            <el-table-column label="方向" width="110" align="center">
              <template #default="{ row }">
                {{ sortDescLabel(row.sortDesc) }}
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="权重" width="80" align="center" />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '显示' : '隐藏' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="{ row }">
                <el-button size="small" link type="primary" @click="openHomeSortDialog(row)">编辑</el-button>
                <el-button size="small" link type="danger" @click="handleDeleteHomeSort(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="首页教程" name="tutorial">
        <el-card shadow="never" v-loading="tutorialLoading">
          <template #header>
            <span>首页 / 租号与出租教程</span>
            <el-button type="primary" size="small" style="float: right" @click="loadTutorials">重新加载</el-button>
          </template>
          <el-alert
            class="mb-12"
            type="info"
            :closable="false"
            show-icon
            title="对应 C 端首页轮播图上方两栏；配图为可公网访问的完整 URL，一行一条。保存后用户端立即生效。"
          />
          <el-row :gutter="16">
            <el-col :xs="24" :md="12">
              <h4 class="tutorial-form-title">租号教程与细则（renter）</h4>
              <el-form label-position="top">
                <el-form-item label="弹窗标题">
                  <el-input v-model="tutorialRenter.title" maxlength="128" show-word-limit placeholder="例如：租号教程与细则" />
                </el-form-item>
                <el-form-item label="文字说明">
                  <el-input v-model="tutorialRenter.content" type="textarea" :rows="10" placeholder="细则、步骤、注意事项等" />
                </el-form-item>
                <el-form-item label="配图 URL（每行一个）">
                  <el-input v-model="tutorialRenter.imageLines" type="textarea" :rows="6" placeholder="https://..." />
                </el-form-item>
                <el-button type="primary" :loading="savingTutorialRenter" @click="saveTutorialRenter">保存租号教程</el-button>
              </el-form>
            </el-col>
            <el-col :xs="24" :md="12">
              <h4 class="tutorial-form-title">出租账号教程与细则（landlord）</h4>
              <el-form label-position="top">
                <el-form-item label="弹窗标题">
                  <el-input v-model="tutorialLandlord.title" maxlength="128" show-word-limit placeholder="例如：出租账号教程与细则" />
                </el-form-item>
                <el-form-item label="文字说明">
                  <el-input v-model="tutorialLandlord.content" type="textarea" :rows="10" placeholder="上架、审核、结算等说明" />
                </el-form-item>
                <el-form-item label="配图 URL（每行一个）">
                  <el-input v-model="tutorialLandlord.imageLines" type="textarea" :rows="6" placeholder="https://..." />
                </el-form-item>
                <el-button type="primary" :loading="savingTutorialLandlord" @click="saveTutorialLandlord">保存出租教程</el-button>
              </el-form>
            </el-col>
          </el-row>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="代肝服务" name="boost">
        <el-card shadow="never" v-loading="boostLoading">
          <template #header>
            <span>首页 / 代肝服务</span>
            <el-button type="primary" size="small" style="float: right; margin-left: 8px" @click="openBoostDialog()">新增</el-button>
          </template>
          <el-alert
            v-if="boostError"
            type="warning"
            :title="boostError"
            show-icon
            :closable="false"
          />
          <el-table v-else :data="boostList" border stripe empty-text="暂无数据">
            <el-table-column prop="id" label="ID" width="80" align="center" />
            <el-table-column prop="title" label="标题" min-width="160" show-overflow-tooltip />
            <el-table-column label="类型" width="130" align="center">
              <template #default="{ row }">
                <el-tag :type="row.type === 'box' ? 'warning' : 'success'" size="small">
                  {{ row.type === 'box' ? '顶级安全箱代肝' : '哈弗币代肝' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
            <el-table-column prop="price" label="价格" width="100" align="center" />
            <el-table-column prop="contact" label="客服" width="150" show-overflow-tooltip />
            <el-table-column label="状态" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '上架' : '下架' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="270" align="center" fixed="right">
              <template #default="{ row }">
                <el-button size="small" link type="primary" @click="openBoostDialog(row)">编辑</el-button>
                <el-button size="small" link type="danger" @click="handleDeleteBoost(row)">删除</el-button>
                <el-switch
                  :model-value="row.status === 1"
                  inline-prompt
                  active-text="上架"
                  inactive-text="下架"
                  @change="(v) => handleBoostStatusChange(row, v)"
                />
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="bannerDialogVisible" :title="bannerForm.id ? '编辑 Banner' : '新增 Banner'" width="520px" destroy-on-close>
      <el-form :model="bannerForm" label-width="90px">
        <el-form-item label="标题">
          <el-input v-model="bannerForm.title" placeholder="例如：官方精选账号上新" />
        </el-form-item>
        <el-form-item label="图片URL">
          <div class="banner-image-url-row">
            <el-input v-model="bannerForm.imageUrl" placeholder="https://..." />
            <OssImageUploadButton label="上传" @success="(u) => (bannerForm.imageUrl = u)" />
          </div>
        </el-form-item>
        <el-form-item label="跳转链接">
          <el-input v-model="bannerForm.linkUrl" placeholder="/lobby 或 https://..." />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="bannerForm.sortOrder" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="bannerForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bannerDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingBanner" @click="saveBanner">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="navDialogVisible" :title="navForm.id ? '编辑入口' : '新增入口'" width="520px" destroy-on-close>
      <el-form :model="navForm" label-width="90px">
        <el-form-item label="名称">
          <el-input v-model="navForm.name" placeholder="例如：账号大厅" />
        </el-form-item>
        <el-form-item label="图标">
          <div class="nav-form-icon-row">
            <el-input v-model="navForm.icon" placeholder="van-icon name，例如 shop-o" />
            <div
              class="nav-king-preview nav-king-preview--sm"
              :style="{ background: previewNavBg(navForm.color) }"
              title="实时预览"
            >
              <VanIcon :name="navForm.icon || 'question-o'" />
            </div>
          </div>
        </el-form-item>
        <el-form-item label="跳转">
          <el-input v-model="navForm.path" placeholder="/lobby 或 https://..." />
        </el-form-item>
        <el-form-item label="颜色">
          <div class="nav-form-color-row">
            <el-color-picker v-model="navForm.color" :predefine="navColorPresets" show-alpha />
            <el-input v-model="navForm.color" placeholder="#3b82f6 或 rgb()" style="width: 160px" />
            <div
              class="nav-king-preview nav-king-preview--sm"
              :style="{ background: previewNavBg(navForm.color) }"
              title="图标+颜色合成预览"
            >
              <VanIcon :name="navForm.icon || 'question-o'" />
            </div>
          </div>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="navForm.sortOrder" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="navForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="navDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingNav" @click="saveNav">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="homeSortDialogVisible" :title="homeSortForm.id ? '编辑首页排序 Tab' : '新增首页排序 Tab'" width="520px" destroy-on-close>
      <el-form :model="homeSortForm" label-width="100px">
        <el-form-item label="Tab 文案" required>
          <el-input v-model="homeSortForm.title" placeholder="例如：综合推荐、低价优先" maxlength="64" show-word-limit />
        </el-form-item>
        <el-form-item label="排序类型" required>
          <el-select v-model="homeSortForm.sortType" style="width: 100%" placeholder="选择排序字段">
            <el-option v-for="o in sortTypeOptions" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序方向">
          <el-select v-model="homeSortForm.sortDesc" clearable placeholder="默认（由后端按类型决定）" style="width: 100%">
            <el-option label="默认（后端规则）" :value="null" />
            <el-option label="升序" :value="0" />
            <el-option label="降序" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="homeSortForm.sortOrder" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="homeSortForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="homeSortDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingHomeSort" @click="saveHomeSort">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="boostDialogVisible" :title="boostForm.id ? '编辑代肝服务' : '新增代肝服务'" width="560px" destroy-on-close>
      <el-form :model="boostForm" label-width="90px">
        <el-form-item label="标题">
          <el-input v-model="boostForm.title" placeholder="例如：哈弗币代肝" />
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="boostForm.type" style="width: 100%">
            <el-option label="哈弗币代肝" value="coin" />
            <el-option label="顶级安全箱代肝" value="box" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="boostForm.description" type="textarea" :rows="3" placeholder="服务内容说明" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="boostForm.price" :min="0" :precision="2" :step="1" />
        </el-form-item>
        <el-form-item label="客服">
          <el-input v-model="boostForm.contact" placeholder="例如：SniperAdmin_01" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="boostForm.sortOrder" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="boostForm.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="boostDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingBoost" @click="saveBoost">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Icon as VanIcon } from 'vant'
import 'vant/es/icon/style/index'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import OssImageUploadButton from '@/components/OssImageUploadButton.vue'
import { usePageMeta } from '@/composables/usePageMeta'
import {
  getBannerList,
  addBanner,
  updateBanner,
  deleteBanner,
  getNavList,
  addNav,
  updateNav,
  deleteNav,
  getBoostServiceList,
  addBoostService,
  updateBoostService,
  updateBoostServiceStatus,
  deleteBoostService,
  getTutorialList,
  saveTutorial,
  getHomeSortPage,
  addHomeSort,
  updateHomeSort,
  deleteHomeSort,
} from '@/api/modules/operate'

const pageMeta = usePageMeta()

/** 与首页金刚区 .icon-box 一致的兜底色（非法值时） */
const navColorPresets = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#64748b',
]

function previewNavBg(color) {
  const s = String(color ?? '').trim()
  if (!s) return '#3b82f6'
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(s)) return s
  if (/^rgb(a)?\(/i.test(s)) return s
  return '#3b82f6'
}

const activeTab = ref('banner')
const bannerLoading = ref(false)
const boostLoading = ref(false)
const navLoading = ref(false)
const homeSortLoading = ref(false)
const homeSortList = ref([])
const homeSortError = ref('')
const homeSortDialogVisible = ref(false)
const savingHomeSort = ref(false)
const homeSortForm = reactive({
  id: null,
  title: '',
  sortType: 1,
  sortDesc: null,
  sortOrder: 0,
  status: 1,
})

const sortTypeOptions = [
  { label: '综合（创建时间）', value: 1 },
  { label: '合计金额（租+押）', value: 2 },
  { label: '最新上架', value: 3 },
  { label: '哈弗币', value: 4 },
  { label: '时租', value: 5 },
  { label: 'AWM', value: 6 },
  { label: '6头', value: 7 },
  { label: '6甲', value: 8 },
  { label: '账号等级（level）', value: 9 },
]

function sortTypeLabel(v) {
  const hit = sortTypeOptions.find((o) => o.value === v)
  return hit ? hit.label : `类型${v ?? '—'}`
}

function sortDescLabel(raw) {
  if (raw === null || raw === undefined) return '默认'
  return raw === 1 ? '降序' : '升序'
}

const tutorialLoading = ref(false)
const savingTutorialRenter = ref(false)
const savingTutorialLandlord = ref(false)
const bannerList = ref([])
const boostList = ref([])
const navList = ref([])
const bannerError = ref('')
const boostError = ref('')
const navError = ref('')

const bannerDialogVisible = ref(false)
const navDialogVisible = ref(false)
const savingBanner = ref(false)
const savingNav = ref(false)
const savingBoost = ref(false)
const boostDialogVisible = ref(false)

const bannerForm = reactive({ id: null, title: '', imageUrl: '', linkUrl: '', sortOrder: 0, status: 1 })
const navForm = reactive({ id: null, name: '', icon: '', path: '', color: '#3b82f6', sortOrder: 0, status: 1 })
const boostForm = reactive({ id: null, title: '', type: 'coin', description: '', price: 0, contact: 'SniperAdmin_01', sortOrder: 0, status: 1 })

const tutorialRenter = reactive({ title: '', content: '', imageLines: '' })
const tutorialLandlord = reactive({ title: '', content: '', imageLines: '' })

const FIXED_BOOST_NAVS = [
  { name: '哈弗币代肝', path: '/boost?type=coin', icon: 'gold-coin-o', color: '#f59e0b', sortOrder: 96 },
  { name: '顶级安全箱代肝', path: '/boost?type=box', icon: 'shield-o', color: '#8b5cf6', sortOrder: 95 },
]

function pickRecords(raw) {
  if (raw == null) return []
  if (Array.isArray(raw)) return raw
  return raw.records ?? raw.list ?? raw.rows ?? raw.content ?? []
}

async function loadBanners() {
  bannerLoading.value = true
  bannerError.value = ''
  try {
    const data = await getBannerList({ current: 1, size: 50 })
    bannerList.value = pickRecords(data)
  } catch (e) {
    console.warn(e)
    bannerError.value =
      '轮播接口不可用（请确认后端已部署 GET /admin/operate/banner/page）'
    bannerList.value = []
  } finally {
    bannerLoading.value = false
  }
}

async function loadNavs() {
  navLoading.value = true
  navError.value = ''
  try {
    const data = await getNavList({ current: 1, size: 50 })
    navList.value = pickRecords(data)
  } catch (e) {
    console.warn(e)
    navError.value = '金刚区接口不可用（请确认后端已部署 GET /admin/operate/nav/page）'
    navList.value = []
  } finally {
    navLoading.value = false
  }
}

async function ensureFixedBoostNavs() {
  const current = [...(navList.value || [])]
  let changed = false
  for (const preset of FIXED_BOOST_NAVS) {
    const hit = current.find((n) => String(n.path || '').trim() === preset.path)
    if (!hit) {
      await addNav({ ...preset, status: 1 })
      changed = true
    }
  }
  if (changed) {
    const data = await getNavList({ current: 1, size: 50 })
    navList.value = pickRecords(data)
  }
}

async function loadHomeSorts() {
  homeSortLoading.value = true
  homeSortError.value = ''
  try {
    const data = await getHomeSortPage({ current: 1, size: 50 })
    homeSortList.value = pickRecords(data)
  } catch (e) {
    console.warn(e)
    homeSortError.value = '首页排序接口不可用（请确认后端已部署 GET /admin/operate/home-sort/page）'
    homeSortList.value = []
  } finally {
    homeSortLoading.value = false
  }
}

function openHomeSortDialog(row) {
  homeSortForm.id = row?.id ?? null
  homeSortForm.title = row?.title ?? ''
  homeSortForm.sortType = row?.sortType != null ? row.sortType : 1
  const sd = row?.sortDesc
  homeSortForm.sortDesc = sd === null || sd === undefined ? null : sd === 1 || sd === true ? 1 : 0
  homeSortForm.sortOrder = row?.sortOrder ?? 0
  homeSortForm.status = row?.status ?? 1
  homeSortDialogVisible.value = true
}

async function saveHomeSort() {
  if (!String(homeSortForm.title || '').trim()) {
    ElMessage.warning('请填写 Tab 文案')
    return
  }
  savingHomeSort.value = true
  try {
    const payload = {
      title: String(homeSortForm.title).trim(),
      sortType: homeSortForm.sortType,
      sortDesc: homeSortForm.sortDesc,
      sortOrder: homeSortForm.sortOrder,
      status: homeSortForm.status,
    }
    if (homeSortForm.id) await updateHomeSort(homeSortForm.id, payload)
    else await addHomeSort(payload)
    ElMessage.success('已保存')
    homeSortDialogVisible.value = false
    await loadHomeSorts()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    savingHomeSort.value = false
  }
}

async function handleDeleteHomeSort(row) {
  await ElMessageBox.confirm(`确认删除「${row?.title || row?.id}」？`, '提示', { type: 'warning' }).catch(() => null)
  if (!row?.id) return
  await deleteHomeSort(row.id)
  ElMessage.success('已删除')
  await loadHomeSorts()
}

async function loadBoost() {
  boostLoading.value = true
  boostError.value = ''
  try {
    const data = await getBoostServiceList({ current: 1, size: 50 })
    boostList.value = pickRecords(data)
  } catch (e) {
    console.warn(e)
    boostError.value =
      '代肝接口不可用（请确认后端已部署 GET /admin/operate/boost/page）'
    boostList.value = []
  } finally {
    boostLoading.value = false
  }
}


function openBannerDialog(row) {
  bannerForm.id = row?.id ?? null
  bannerForm.title = row?.title ?? ''
  bannerForm.imageUrl = row?.imageUrl ?? ''
  bannerForm.linkUrl = row?.linkUrl ?? ''
  bannerForm.sortOrder = row?.sortOrder ?? 0
  bannerForm.status = row?.status ?? 1
  bannerDialogVisible.value = true
}

async function saveBanner() {
  if (!bannerForm.title || !bannerForm.imageUrl) {
    ElMessage.warning('请填写标题与图片URL')
    return
  }
  savingBanner.value = true
  try {
    const payload = {
      title: bannerForm.title,
      imageUrl: bannerForm.imageUrl,
      linkUrl: bannerForm.linkUrl,
      sortOrder: bannerForm.sortOrder,
      status: bannerForm.status,
    }
    if (bannerForm.id) await updateBanner(bannerForm.id, payload)
    else await addBanner(payload)
    ElMessage.success('已保存')
    bannerDialogVisible.value = false
    loadBanners()
  } finally {
    savingBanner.value = false
  }
}

async function handleDeleteBanner(row) {
  await ElMessageBox.confirm(`确认删除 Banner「${row?.title || row?.id}」？`, '提示', { type: 'warning' }).catch(() => null)
  if (!row?.id) return
  await deleteBanner(row.id)
  ElMessage.success('已删除')
  loadBanners()
}

function openNavDialog(row) {
  navForm.id = row?.id ?? null
  navForm.name = row?.name ?? ''
  navForm.icon = row?.icon ?? ''
  navForm.path = row?.path ?? ''
  navForm.color = row?.color ?? '#3b82f6'
  navForm.sortOrder = row?.sortOrder ?? 0
  navForm.status = row?.status ?? 1
  navDialogVisible.value = true
}

async function saveNav() {
  if (!navForm.name || !navForm.icon || !navForm.path) {
    ElMessage.warning('请填写名称/图标/跳转')
    return
  }
  savingNav.value = true
  try {
    const payload = {
      name: navForm.name,
      icon: navForm.icon,
      path: navForm.path,
      color: navForm.color,
      sortOrder: navForm.sortOrder,
      status: navForm.status,
    }
    if (navForm.id) await updateNav(navForm.id, payload)
    else await addNav(payload)
    ElMessage.success('已保存')
    navDialogVisible.value = false
    loadNavs()
  } finally {
    savingNav.value = false
  }
}

async function handleDeleteNav(row) {
  await ElMessageBox.confirm(`确认删除入口「${row?.name || row?.id}」？`, '提示', { type: 'warning' }).catch(() => null)
  if (!row?.id) return
  await deleteNav(row.id)
  ElMessage.success('已删除')
  loadNavs()
}

function openBoostDialog(row) {
  boostForm.id = row?.id ?? null
  boostForm.title = row?.title ?? ''
  boostForm.type = row?.type === 'box' ? 'box' : 'coin'
  boostForm.description = row?.description ?? ''
  boostForm.price = Number(row?.price ?? 0)
  boostForm.contact = row?.contact ?? 'SniperAdmin_01'
  boostForm.sortOrder = row?.sortOrder ?? 0
  boostForm.status = row?.status ?? 1
  boostDialogVisible.value = true
}

async function saveBoost() {
  if (!boostForm.title) {
    ElMessage.warning('请填写代肝服务标题')
    return
  }
  savingBoost.value = true
  try {
    const payload = {
      title: boostForm.title,
      type: boostForm.type,
      description: boostForm.description,
      price: boostForm.price,
      contact: boostForm.contact,
      sortOrder: boostForm.sortOrder,
      status: boostForm.status,
    }
    if (boostForm.id) await updateBoostService(boostForm.id, payload)
    else await addBoostService(payload)
    boostDialogVisible.value = false
    await loadBoost()
    ElMessage.success('代肝服务已保存')
  } finally {
    savingBoost.value = false
  }
}

async function handleBoostStatusChange(row, checked) {
  const status = checked ? 1 : 0
  await updateBoostServiceStatus(row.id, { status })
  row.status = status
  ElMessage.success(status === 1 ? '已上架' : '已下架')
}

async function handleDeleteBoost(row) {
  await ElMessageBox.confirm(`确认删除代肝服务「${row?.title || row?.id}」？`, '提示', { type: 'warning' }).catch(() => null)
  if (!row?.id) return
  await deleteBoostService(row.id)
  ElMessage.success('已删除')
  await loadBoost()
}

function parseImageLines(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function fillTutorialForms(list) {
  const arr = Array.isArray(list) ? list : []
  const r = arr.find((x) => x.code === 'renter')
  const l = arr.find((x) => x.code === 'landlord')
  tutorialRenter.title = r?.title ?? ''
  tutorialRenter.content = r?.content ?? ''
  tutorialRenter.imageLines = Array.isArray(r?.images) ? r.images.join('\n') : ''
  tutorialLandlord.title = l?.title ?? ''
  tutorialLandlord.content = l?.content ?? ''
  tutorialLandlord.imageLines = Array.isArray(l?.images) ? l.images.join('\n') : ''
}

async function loadTutorials() {
  tutorialLoading.value = true
  try {
    const data = await getTutorialList()
    fillTutorialForms(Array.isArray(data) ? data : [])
  } catch (e) {
    ElMessage.error(e?.message || '加载教程失败')
  } finally {
    tutorialLoading.value = false
  }
}

async function saveTutorialRenter() {
  if (!String(tutorialRenter.title || '').trim()) {
    ElMessage.warning('请填写标题')
    return
  }
  savingTutorialRenter.value = true
  try {
    await saveTutorial('renter', {
      title: String(tutorialRenter.title).trim(),
      content: tutorialRenter.content || '',
      imageUrls: parseImageLines(tutorialRenter.imageLines),
    })
    ElMessage.success('租号教程已保存')
    await loadTutorials()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    savingTutorialRenter.value = false
  }
}

async function saveTutorialLandlord() {
  if (!String(tutorialLandlord.title || '').trim()) {
    ElMessage.warning('请填写标题')
    return
  }
  savingTutorialLandlord.value = true
  try {
    await saveTutorial('landlord', {
      title: String(tutorialLandlord.title).trim(),
      content: tutorialLandlord.content || '',
      imageUrls: parseImageLines(tutorialLandlord.imageLines),
    })
    ElMessage.success('出租教程已保存')
    await loadTutorials()
  } catch (e) {
    ElMessage.error(e?.message || '保存失败')
  } finally {
    savingTutorialLandlord.value = false
  }
}

onMounted(() => {
  loadBanners()
  loadNavs().then(() => ensureFixedBoostNavs())
  loadHomeSorts()
  loadBoost()
  loadTutorials()
})
</script>

<style scoped>
.operate-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.op-tabs :deep(.el-tabs__content) {
  padding-top: 8px;
}
.mb-12 {
  margin-bottom: 12px;
}

.nav-king-preview {
  width: 48px;
  height: 48px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
  box-sizing: border-box;
  border: 1px solid var(--el-border-color-lighter);
}
.nav-king-preview--sm {
  width: 40px;
  height: 40px;
  font-size: 20px;
  border-radius: 12px;
  flex-shrink: 0;
}
.color-preview-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.color-swatch {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid var(--el-border-color);
  flex-shrink: 0;
}
.color-hex {
  font-size: 12px;
  color: var(--el-text-color-regular);
}
.nav-form-icon-row,
.nav-form-color-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  width: 100%;
}
.nav-form-icon-row .el-input {
  flex: 1;
  min-width: 180px;
}
.tutorial-form-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.banner-image-url-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}
.banner-image-url-row .el-input {
  flex: 1;
  min-width: 0;
}
</style>
