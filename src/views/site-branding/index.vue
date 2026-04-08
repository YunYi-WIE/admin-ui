<template>

  <div class="site-branding-page">

    <AdminPageHeader

      :title="pageMeta.title"

      :description="pageMeta.description"

      :api-hint="pageMeta.apiRef"

    />



    <el-card shadow="never" v-loading="loading">

      <el-form ref="formRef" :model="form" :rules="rules" label-width="148px" class="brand-form" @submit.prevent>

        <el-divider content-position="left">基础展示</el-divider>

        <el-form-item label="网站名称" prop="siteName">

          <el-input v-model="form.siteName" maxlength="64" show-word-limit placeholder="C 端导航栏、登录页标题等" />

        </el-form-item>

        <el-form-item label="Logo URL" prop="logoUrl">

          <el-input

            v-model="form.logoUrl"

            type="textarea"

            :rows="2"

            maxlength="512"

            show-word-limit

            placeholder="可公网访问的完整图片地址，留空则 C 端使用打包默认 Logo"

          />

        </el-form-item>

        <el-form-item label="本地上传">

          <OssImageUploadButton

            label="选择图片填入 Logo URL"

            @success="(u) => (form.logoUrl = u)"

          />

        </el-form-item>

        <el-form-item label="预览">

          <div class="preview-row">

            <div v-if="previewUrl" class="preview-logo-wrap">

              <img :src="previewUrl" alt="logo" class="preview-logo" @error="previewError = true" />

            </div>

            <span v-else class="preview-placeholder">未填写 URL 时使用站点默认图</span>

            <span class="preview-name">{{ form.siteName || '网站名称' }}</span>

          </div>

        </el-form-item>



        <el-divider content-position="left">客服与 C 端说明</el-divider>

        <el-form-item label="客服微信号/说明" prop="customerWechat">

          <el-input

            v-model="form.customerWechat"

            maxlength="128"

            show-word-limit

            placeholder="例如：yunxiao666 或「添加企业微信…」"

          />

        </el-form-item>

        <el-form-item label="客服二维码 URL" prop="customerQrUrl">

          <el-input

            v-model="form.customerQrUrl"

            type="textarea"

            :rows="2"

            maxlength="512"

            show-word-limit

            placeholder="二维码图片完整 URL；C 端详情「联系客服」优先展示此图"

          />

        </el-form-item>

        <el-form-item label="本地上传">

          <OssImageUploadButton

            label="选择图片填入二维码 URL"

            @success="(u) => (form.customerQrUrl = u)"

          />

          <span class="oss-upload-hint">与 C 端发布使用同一 OSS 接口，需已配置云存储。</span>

        </el-form-item>

        <el-form-item v-if="qrPreview" label="二维码预览">

          <div class="qr-preview-wrap">

            <img :src="qrPreview" alt="qr" class="qr-preview-img" />

          </div>

        </el-form-item>

        <el-form-item label="详情页免责声明" prop="detailDisclaimer">

          <el-input

            v-model="form.detailDisclaimer"

            type="textarea"

            :rows="6"

            maxlength="20000"

            show-word-limit

            placeholder="展示在账号详情页底部；纯文本，支持换行"

          />

        </el-form-item>



        <el-divider content-position="left">支付页</el-divider>

        <el-form-item label="扫码区提示" prop="payChannelHint">

          <el-input

            v-model="form.payChannelHint"

            maxlength="500"

            show-word-limit

            placeholder="显示在支付方式下方，如：请核对金额后再扫码"

          />

        </el-form-item>

        <el-form-item label="支付成功弹窗" prop="paySuccessPopupEnabled">

          <el-switch v-model="form.paySuccessPopupEnabled" active-text="开启" inactive-text="关闭" />

          <span class="field-hint">关闭时 C 端仅 Toast，不弹窗</span>

        </el-form-item>

        <el-form-item label="支付成功文案" prop="paySuccessNotice">

          <el-input

            v-model="form.paySuccessNotice"

            type="textarea"

            :rows="4"

            maxlength="20000"

            show-word-limit

            placeholder="支付成功弹窗正文；留空则 C 端使用默认提示"

          />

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

import { ref, reactive, computed, watch, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

import AdminPageHeader from '@/components/AdminPageHeader.vue'

import OssImageUploadButton from '@/components/OssImageUploadButton.vue'

import { getAdminSiteBranding, putAdminSiteBranding } from '@/api/modules/siteBranding.js'



const pageMeta = {

  title: '站点品牌',

  description:

    '配置 C 端站点名称、Logo、客服入口、详情免责声明与支付页提示；与 Banner 相同，图片需使用可外网访问的图床 URL。',

  apiRef: 'GET /admin/site/branding · PUT /admin/site/branding'

}



const formRef = ref(null)

const loading = ref(false)

const saving = ref(false)

const previewError = ref(false)



const form = reactive({

  siteName: '',

  logoUrl: '',

  customerWechat: '',

  customerQrUrl: '',

  detailDisclaimer: '',

  payChannelHint: '',

  paySuccessNotice: '',

  paySuccessPopupEnabled: true

})



const rules = {

  siteName: [{ required: true, message: '请填写网站名称', trigger: 'blur' }]

}



const previewUrl = computed(() => {

  if (previewError.value) return ''

  const u = (form.logoUrl || '').trim()

  return u || ''

})



const qrPreview = computed(() => {

  const u = (form.customerQrUrl || '').trim()

  return u || ''

})



watch(

  () => form.logoUrl,

  () => {

    previewError.value = false

  }

)



function applyData(data) {

  if (!data) return

  form.siteName = data.siteName ?? ''

  form.logoUrl = data.logoUrl ?? ''

  form.customerWechat = data.customerWechat ?? ''

  form.customerQrUrl = data.customerQrUrl ?? ''

  form.detailDisclaimer = data.detailDisclaimer ?? ''

  form.payChannelHint = data.payChannelHint ?? ''

  form.paySuccessNotice = data.paySuccessNotice ?? ''

  form.paySuccessPopupEnabled =

    data.paySuccessPopupEnabled === undefined ? true : Boolean(data.paySuccessPopupEnabled)

}



async function load() {

  loading.value = true

  previewError.value = false

  try {

    const data = await getAdminSiteBranding()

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

    await putAdminSiteBranding({

      siteName: form.siteName.trim(),

      logoUrl: (form.logoUrl || '').trim() || undefined,

      customerWechat: (form.customerWechat || '').trim(),

      customerQrUrl: (form.customerQrUrl || '').trim(),

      detailDisclaimer: (form.detailDisclaimer || '').trim(),

      payChannelHint: (form.payChannelHint || '').trim(),

      paySuccessNotice: (form.paySuccessNotice || '').trim(),

      paySuccessPopupEnabled: form.paySuccessPopupEnabled

    })

    ElMessage.success('已保存')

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

.site-branding-page {

  max-width: 880px;

}

.brand-form {

  max-width: 820px;

}

.preview-row {

  display: flex;

  align-items: center;

  gap: 16px;

  flex-wrap: wrap;

}

.preview-logo-wrap {

  width: 40px;

  height: 40px;

  border-radius: 8px;

  overflow: hidden;

  border: 1px solid var(--el-border-color);

  background: #f8fafc;

}

.preview-logo {

  width: 100%;

  height: 100%;

  object-fit: cover;

}

.preview-placeholder {

  font-size: 13px;

  color: var(--el-text-color-secondary);

}

.preview-name {

  font-weight: 700;

  font-size: 16px;

  color: var(--el-text-color-primary);

}

.field-hint {

  display: inline-block;

  margin-left: 12px;

  font-size: 12px;

  color: var(--el-text-color-secondary);

}

.qr-preview-wrap {

  width: 120px;

  height: 120px;

  border-radius: 8px;

  overflow: hidden;

  border: 1px solid var(--el-border-color);

  background: #f8fafc;

}

.qr-preview-img {

  width: 100%;

  height: 100%;

  object-fit: contain;

}

.oss-upload-hint {

  display: block;

  margin-top: 8px;

  font-size: 12px;

  color: var(--el-text-color-secondary);

  line-height: 1.4;

}

</style>

