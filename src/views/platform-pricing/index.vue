<template>
  <div class="platform-pricing-page">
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
        class="hint-alert"
        title="上架与展示、租押建议、增值项小数、押金档位、结算费率与成交额减免、订单超时等均在此配置；「结算档位」页单独维护按累计时长分档的费率与补贴。"
      />

      <el-form ref="formRef" :model="form" :rules="rules" label-width="180px" class="pricing-form" @submit.prevent>
        <el-divider content-position="left">上架与展示</el-divider>
        <el-form-item label="上架费（元）" prop="listingFee">
          <el-input-number v-model="form.listingFee" :min="0" :precision="2" :step="0.5" controls-position="right" />
        </el-form-item>
        <el-form-item label="展示时长（小时）" prop="listingDurationHours">
          <el-input-number v-model="form.listingDurationHours" :min="1" :max="8760" :step="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="最低体力等级" prop="minStaminaLevel">
          <el-input-number v-model="form.minStaminaLevel" :min="1" :max="99" :step="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="最低负重等级" prop="minCarryCapacity">
          <el-input-number v-model="form.minCarryCapacity" :min="1" :max="99" :step="1" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">租押建议（发布页参考）</el-divider>
        <el-form-item label="建议时租下限（元）" prop="suggestRentFloor">
          <el-input-number v-model="form.suggestRentFloor" :min="0" :precision="2" :step="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="建议押金下限（元）" prop="suggestDepositMin">
          <el-input-number v-model="form.suggestDepositMin" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="出租方每10M最低价（元）" prop="landlordMinRatePer10m">
          <el-input-number
            v-model="form.landlordMinRatePer10m"
            :min="0.01"
            :max="999"
            :precision="2"
            :step="0.1"
            controls-position="right"
          />
          <span class="field-hint">哈弗币分档「每10M单价」在「租价估值」页配置。</span>
        </el-form-item>

        <el-divider content-position="left">订单与基础结算参数</el-divider>
        <el-form-item label="综合结算费率下限（%）" prop="leaseRateFloorPercent">
          <el-input-number
            v-model="form.leaseRateFloorPercent"
            :min="0"
            :max="50"
            :precision="2"
            :step="0.5"
            controls-position="right"
          />
          <span class="field-hint">买卖方未单独配置时，均不低于该百分比（折算为小数后与档位叠加）。</span>
        </el-form-item>
        <el-form-item label="租赁方费率下限（%）" prop="buyerLeaseRateFloorPercent">
          <el-input-number v-model="form.buyerLeaseRateFloorPercent" :min="0" :max="50" :precision="2" :step="0.5" controls-position="right" />
        </el-form-item>
        <el-form-item label="出租方费率下限（%）" prop="sellerLeaseRateFloorPercent">
          <el-input-number v-model="form.sellerLeaseRateFloorPercent" :min="0" :max="50" :precision="2" :step="0.5" controls-position="right" />
        </el-form-item>
        <el-form-item label="成交额减免门槛1（元）" prop="volDiscountThreshold1">
          <el-input-number v-model="form.volDiscountThreshold1" :min="0" :precision="2" :step="100" controls-position="right" />
        </el-form-item>
        <el-form-item label="成交额减免门槛2（元）" prop="volDiscountThreshold2">
          <el-input-number v-model="form.volDiscountThreshold2" :min="0" :precision="2" :step="100" controls-position="right" />
        </el-form-item>
        <el-form-item label="成交额减免门槛3（元）" prop="volDiscountThreshold3">
          <el-input-number v-model="form.volDiscountThreshold3" :min="0" :precision="2" :step="100" controls-position="right" />
        </el-form-item>
        <el-form-item label="减免百分点上限" prop="volDiscountMaxPoints">
          <el-input-number v-model="form.volDiscountMaxPoints" :min="0" :max="3" :step="1" controls-position="right" />
          <span class="field-hint">满额后对应下调 1%/2%/3%，且不超过此处上限。</span>
        </el-form-item>
        <el-form-item label="待支付超时（分钟）" prop="orderPayTimeoutMinutes">
          <el-input-number v-model="form.orderPayTimeoutMinutes" :min="1" :max="10080" :step="1" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">租价增值项（元 / 每10M）</el-divider>
        <p class="field-hint addon-scope-hint">与 C 端皮肤字典一致：特殊刀皮、人物红皮、武器皮肤。</p>
        <el-form-item label="保险≥4档" prop="addonInsGe4">
          <el-input-number v-model="form.addonInsGe4" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="保险=3档" prop="addonInsEq3">
          <el-input-number v-model="form.addonInsEq3" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="每把特殊刀皮" prop="addonKnife">
          <el-input-number v-model="form.addonKnife" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="每个人物红皮" prop="addonRed">
          <el-input-number v-model="form.addonRed" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="每件武器皮肤" prop="addonBrick">
          <el-input-number v-model="form.addonBrick" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="满体" prop="addonFullStamina">
          <el-input-number v-model="form.addonFullStamina" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>
        <el-form-item label="满负重" prop="addonFullCarry">
          <el-input-number v-model="form.addonFullCarry" :min="0" :precision="4" :step="0.05" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">押金建议档位（元）</el-divider>
        <el-form-item label="≤20M 有皮肤加成" prop="depM20Rich">
          <el-input-number v-model="form.depM20Rich" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="21–30M 无加成" prop="depM30Plain">
          <el-input-number v-model="form.depM30Plain" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="21–30M 有加成" prop="depM30Rich">
          <el-input-number v-model="form.depM30Rich" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="31–50M 无加成" prop="depM50Plain">
          <el-input-number v-model="form.depM50Plain" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="31–50M 有加成" prop="depM50Rich">
          <el-input-number v-model="form.depM50Rich" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="51–400M" prop="depM400Plain">
          <el-input-number v-model="form.depM400Plain" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>
        <el-form-item label="超稀有组合下限" prop="depSuperRichMin">
          <el-input-number v-model="form.depSuperRichMin" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">AWM 押金</el-divider>
        <el-form-item label="发数步长" prop="awmRoundSize">
          <el-input-number v-model="form.awmRoundSize" :min="1" :max="100000" :step="1" controls-position="right" />
        </el-form-item>
        <el-form-item label="每步长加价（元）" prop="awmYuanPerRound">
          <el-input-number v-model="form.awmYuanPerRound" :min="0" :precision="2" :step="10" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">其他文档口径</el-divider>
        <el-form-item label="每24h最低租金（元）" prop="minRentPaymentPer24h">
          <el-input-number v-model="form.minRentPaymentPer24h" :min="0" :precision="2" :step="0.5" controls-position="right" />
        </el-form-item>
        <el-form-item label="售出展示补贴（元/天）" prop="listingSaleSubsidyPerDay">
          <el-input-number v-model="form.listingSaleSubsidyPerDay" :min="0" :precision="2" :step="0.5" controls-position="right" />
        </el-form-item>

        <el-divider content-position="left">余额页说明</el-divider>
        <el-form-item label="租赁结算说明" prop="leaseSettlementHint">
          <el-input v-model="form.leaseSettlementHint" type="textarea" :rows="3" maxlength="1200" show-word-limit placeholder="展示在 C 端余额/资产说明；留空则用系统默认" />
        </el-form-item>

        <el-divider content-position="left">发布页文案（C 端）</el-divider>
        <el-form-item label="租金须知摘要" prop="publishRentNoticeShort">
          <el-input
            v-model="form.publishRentNoticeShort"
            maxlength="500"
            show-word-limit
            type="textarea"
            :rows="2"
            placeholder="短句展示在发布页「租金」旁入口，可配合详情弹窗"
          />
        </el-form-item>
        <el-form-item label="租金须知详情" prop="publishRentNoticeDetail">
          <el-input
            v-model="form.publishRentNoticeDetail"
            type="textarea"
            :rows="5"
            maxlength="20000"
            show-word-limit
            placeholder="多行说明；C 端可通过发布页接口一并下发"
          />
        </el-form-item>
        <el-form-item label="押金说明" prop="publishDepositNotice">
          <el-input
            v-model="form.publishDepositNotice"
            type="textarea"
            :rows="5"
            maxlength="20000"
            show-word-limit
            placeholder="押金相关说明，与租押建议接口展示配合使用"
          />
        </el-form-item>

        <el-form-item v-if="form.updateTime">
          <span class="muted">上次保存：{{ form.updateTime }}</span>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSave">保存</el-button>
          <el-button @click="load">重新加载</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { getAdminPlatformPricing, putAdminPlatformPricing } from '@/api/modules/platformPricing.js'

const pageMeta = {
  title: '平台收费',
  description: '上架费、展示期、上架门槛、租押建议、出租底价、结算费率与成交额减免、增值项与押金档位、订单超时与文案等。',
  apiRef: 'GET /admin/platform/pricing · PUT /admin/platform/pricing'
}

const formRef = ref(null)
const loading = ref(false)
const saving = ref(false)

const form = reactive({
  listingFee: 5,
  listingDurationHours: 72,
  minStaminaLevel: 4,
  minCarryCapacity: 4,
  suggestRentFloor: 14,
  suggestDepositMin: 150,
  landlordMinRatePer10m: 14,
  leaseRateFloorPercent: 7,
  buyerLeaseRateFloorPercent: 7,
  sellerLeaseRateFloorPercent: 7,
  volDiscountThreshold1: 5000,
  volDiscountThreshold2: 15000,
  volDiscountThreshold3: 30000,
  volDiscountMaxPoints: 3,
  orderPayTimeoutMinutes: 15,
  addonInsGe4: 0.7,
  addonInsEq3: 0.3,
  addonKnife: 0.3,
  addonRed: 0.2,
  addonBrick: 0.4,
  addonFullStamina: 0.4,
  addonFullCarry: 0.3,
  depM20Rich: 300,
  depM30Plain: 200,
  depM30Rich: 400,
  depM50Plain: 300,
  depM50Rich: 400,
  depM400Plain: 500,
  depSuperRichMin: 700,
  awmRoundSize: 100,
  awmYuanPerRound: 100,
  minRentPaymentPer24h: 5,
  listingSaleSubsidyPerDay: 4,
  leaseSettlementHint: '',
  publishRentNoticeShort: '',
  publishRentNoticeDetail: '',
  publishDepositNotice: '',
  updateTime: ''
})

const rules = {
  listingFee: [{ required: true, message: '请填写上架费', trigger: 'blur' }],
  listingDurationHours: [{ required: true, message: '请填写展示时长', trigger: 'blur' }],
  minStaminaLevel: [{ required: true, message: '请填写最低体力', trigger: 'blur' }],
  minCarryCapacity: [{ required: true, message: '请填写最低负重', trigger: 'blur' }],
  suggestRentFloor: [{ required: true, message: '请填写建议时租下限', trigger: 'blur' }],
  suggestDepositMin: [{ required: true, message: '请填写建议押金下限', trigger: 'blur' }],
  landlordMinRatePer10m: [{ required: true, message: '请填写出租方每10M最低价', trigger: 'blur' }],
  leaseRateFloorPercent: [{ required: true, message: '请填写费率下限', trigger: 'blur' }],
  orderPayTimeoutMinutes: [{ required: true, message: '请填写超时分钟数', trigger: 'blur' }]
}

function num(d, fallback) {
  const n = Number(d ?? fallback)
  return Number.isFinite(n) ? n : fallback
}

function applyData(d) {
  if (!d) return
  form.listingFee = num(d.listingFee, 0)
  form.listingDurationHours = num(d.listingDurationHours, 72)
  form.minStaminaLevel = num(d.minStaminaLevel, 4)
  form.minCarryCapacity = num(d.minCarryCapacity, 4)
  form.suggestRentFloor = num(d.suggestRentFloor, 14)
  form.suggestDepositMin = num(d.suggestDepositMin, 150)
  form.landlordMinRatePer10m = num(d.landlordMinRatePer10m, 14)
  form.leaseRateFloorPercent = num(d.leaseRateFloorPercent, 7)
  form.buyerLeaseRateFloorPercent = num(d.buyerLeaseRateFloorPercent ?? d.leaseRateFloorPercent, 7)
  form.sellerLeaseRateFloorPercent = num(d.sellerLeaseRateFloorPercent ?? d.leaseRateFloorPercent, 7)
  form.volDiscountThreshold1 = num(d.volDiscountThreshold1, 5000)
  form.volDiscountThreshold2 = num(d.volDiscountThreshold2, 15000)
  form.volDiscountThreshold3 = num(d.volDiscountThreshold3, 30000)
  form.volDiscountMaxPoints = num(d.volDiscountMaxPoints, 3)
  form.orderPayTimeoutMinutes = num(d.orderPayTimeoutMinutes, 15)
  form.addonInsGe4 = num(d.addonInsGe4, 0.7)
  form.addonInsEq3 = num(d.addonInsEq3, 0.3)
  form.addonKnife = num(d.addonKnife, 0.3)
  form.addonRed = num(d.addonRed, 0.2)
  form.addonBrick = num(d.addonBrick, 0.4)
  form.addonFullStamina = num(d.addonFullStamina, 0.4)
  form.addonFullCarry = num(d.addonFullCarry, 0.3)
  form.depM20Rich = num(d.depM20Rich, 300)
  form.depM30Plain = num(d.depM30Plain, 200)
  form.depM30Rich = num(d.depM30Rich, 400)
  form.depM50Plain = num(d.depM50Plain, 300)
  form.depM50Rich = num(d.depM50Rich, 400)
  form.depM400Plain = num(d.depM400Plain, 500)
  form.depSuperRichMin = num(d.depSuperRichMin, 700)
  form.awmRoundSize = num(d.awmRoundSize, 100)
  form.awmYuanPerRound = num(d.awmYuanPerRound, 100)
  form.minRentPaymentPer24h = num(d.minRentPaymentPer24h, 5)
  form.listingSaleSubsidyPerDay = num(d.listingSaleSubsidyPerDay, 4)
  form.leaseSettlementHint = d.leaseSettlementHint != null ? String(d.leaseSettlementHint) : ''
  form.publishRentNoticeShort = d.publishRentNoticeShort != null ? String(d.publishRentNoticeShort) : ''
  form.publishRentNoticeDetail = d.publishRentNoticeDetail != null ? String(d.publishRentNoticeDetail) : ''
  form.publishDepositNotice = d.publishDepositNotice != null ? String(d.publishDepositNotice) : ''
  form.updateTime = d.updateTime ? String(d.updateTime).replace('T', ' ') : ''
}

async function load() {
  loading.value = true
  try {
    const data = await getAdminPlatformPricing()
    applyData(data)
  } catch (e) {
    ElMessage.error(e?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  await formRef.value?.validate?.().catch(() => Promise.reject())
  saving.value = true
  try {
    const data = await putAdminPlatformPricing({
      listingFee: form.listingFee,
      listingDurationHours: form.listingDurationHours,
      minStaminaLevel: form.minStaminaLevel,
      minCarryCapacity: form.minCarryCapacity,
      suggestRentFloor: form.suggestRentFloor,
      suggestDepositMin: form.suggestDepositMin,
      landlordMinRatePer10m: form.landlordMinRatePer10m,
      leaseRateFloorPercent: form.leaseRateFloorPercent,
      buyerLeaseRateFloorPercent: form.buyerLeaseRateFloorPercent,
      sellerLeaseRateFloorPercent: form.sellerLeaseRateFloorPercent,
      volDiscountThreshold1: form.volDiscountThreshold1,
      volDiscountThreshold2: form.volDiscountThreshold2,
      volDiscountThreshold3: form.volDiscountThreshold3,
      volDiscountMaxPoints: form.volDiscountMaxPoints,
      addonInsGe4: form.addonInsGe4,
      addonInsEq3: form.addonInsEq3,
      addonKnife: form.addonKnife,
      addonRed: form.addonRed,
      addonBrick: form.addonBrick,
      addonFullStamina: form.addonFullStamina,
      addonFullCarry: form.addonFullCarry,
      depM20Rich: form.depM20Rich,
      depM30Plain: form.depM30Plain,
      depM30Rich: form.depM30Rich,
      depM50Plain: form.depM50Plain,
      depM50Rich: form.depM50Rich,
      depM400Plain: form.depM400Plain,
      depSuperRichMin: form.depSuperRichMin,
      awmRoundSize: form.awmRoundSize,
      awmYuanPerRound: form.awmYuanPerRound,
      minRentPaymentPer24h: form.minRentPaymentPer24h,
      listingSaleSubsidyPerDay: form.listingSaleSubsidyPerDay,
      leaseSettlementHint: (form.leaseSettlementHint || '').trim(),
      orderPayTimeoutMinutes: form.orderPayTimeoutMinutes,
      publishRentNoticeShort: (form.publishRentNoticeShort || '').trim(),
      publishRentNoticeDetail: (form.publishRentNoticeDetail || '').trim(),
      publishDepositNotice: (form.publishDepositNotice || '').trim()
    })
    ElMessage.success('已保存')
    applyData(data)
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
.platform-pricing-page {
  max-width: 960px;
}
.pricing-form {
  margin-top: 12px;
  max-width: 900px;
}
.hint-alert {
  margin-bottom: 8px;
}
.field-hint {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  line-height: 1.4;
}
.muted {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
.addon-scope-hint {
  margin: -4px 0 10px;
}
</style>
