<template>
  <div class="skin-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="皮肤名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入皮肤名称" clearable />
        </el-form-item>
        <el-form-item label="皮肤类型">
          <el-select v-model="searchForm.skinType" placeholder="全部类型" clearable>
            <el-option label="特殊刀皮" value="1" />
            <el-option label="人物红皮" value="2" />
            <el-option label="武器皮肤" value="3" />
            <el-option label="人物金皮" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="上架" value="1" />
            <el-option label="下架" value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="openDialog('add')">新增皮肤</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="皮肤ID" width="100" align="center" />
        <el-table-column prop="skinName" label="皮肤名称" width="180" />
        <el-table-column label="皮肤类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getSkinTypeTag(scope.row.skinType)">{{ getSkinTypeText(scope.row.skinType) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 1" type="success">上架</el-tag>
            <el-tag v-else type="danger">下架</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center" />
        <el-table-column label="操作" width="180" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link :icon="Edit" @click="openDialog('edit', scope.row)">编辑</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination background layout="total, prev, pager, next" :total="total" :current-page="page.current" :page-size="page.size" @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px" destroy-on-close>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="皮肤名称" prop="skinName">
          <el-input v-model="form.skinName" placeholder="请输入皮肤名称" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="皮肤类型" prop="skinType">
          <el-select v-model="form.skinType" placeholder="请选择皮肤类型">
            <el-option label="特殊刀皮" value="1" />
            <el-option label="人物红皮" value="2" />
            <el-option label="武器皮肤" value="3" />
            <el-option label="人物金皮" value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">上架</el-radio>
            <el-radio :label="2">下架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getSkinList, addSkin, updateSkin, deleteSkin } from '@/api/modules/skin';
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

const searchForm = reactive({ keyword: '', skinType: '', status: '' });
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });

const dialogVisible = ref(false);
const dialogType = ref('add'); // 'add' or 'edit'
const dialogTitle = ref('新增皮肤');
const formRef = ref(null);

const form = reactive({
  id: null,
  skinName: '',
  skinType: '',
  status: 1
});

const rules = {
  skinName: [
    { required: true, message: '请输入皮肤名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在1到50个字符', trigger: 'blur' }
  ],
  skinType: [
    { required: true, message: '请选择皮肤类型', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
};

const getSkinTypeText = (type) => {
  const map = { 1: '特殊刀皮', 2: '人物红皮', 3: '武器皮肤', 4: '人物金皮' };
  return map[type] ?? map[Number(type)] ?? '未知';
};

const getSkinTypeTag = (type) => {
  const map = { 1: 'danger', 2: 'warning', 3: 'info', 4: 'success' };
  return map[type] ?? map[Number(type)] ?? '';
};

const loadData = async () => {
  loading.value = true;
  try {
    const params = {
      current: page.current,
      size: page.size,
      keyword: searchForm.keyword || undefined,
      skinType: searchForm.skinType ? parseInt(searchForm.skinType) : undefined,
      status: searchForm.status ? parseInt(searchForm.status) : undefined
    }

    const data = await getSkinList(params)
    let list = Array.isArray(data) ? data : (data.records || data.list || [])
    const t = data.total
    if (typeof t === 'number') {
      total.value = t
    } else {
      total.value = list.length
    }
    if (typeof t !== 'number') {
      const start = (page.current - 1) * page.size
      list = list.slice(start, start + page.size)
    }
    tableData.value = list.map(item => ({
      id: item.id,
      skinName: item.skinName,
      skinType: item.skinType,
      status: item.status,
      createTime: item.createTime || ''
    }));
  } catch (error) {
    console.error('加载皮肤数据失败:', error);
    ElMessage.error('加载数据失败');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});

const handleSearch = () => {
  page.current = 1;
  loadData();
};

const resetSearch = () => {
  searchForm.keyword = '';
  searchForm.skinType = '';
  searchForm.status = '';
  page.current = 1;
  loadData();
};

const handlePageChange = (newPage) => {
  page.current = newPage;
  loadData();
};

const openDialog = (type, row = null) => {
  dialogType.value = type;
  dialogTitle.value = type === 'add' ? '新增皮肤' : '编辑皮肤';

  if (type === 'edit' && row) {
    form.id = row.id;
    form.skinName = row.skinName;
    form.skinType = String(row.skinType);
    form.status = row.status;
  } else {
    form.id = null;
    form.skinName = '';
    form.skinType = '';
    form.status = 1;
  }

  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    const formData = {
      skinName: form.skinName,
      skinType: parseInt(form.skinType),
      status: form.status
    };

    if (dialogType.value === 'add') {
      await addSkin(formData);
      ElMessage.success('新增皮肤成功');
    } else {
      await updateSkin(form.id, formData);
      ElMessage.success('修改皮肤成功');
    }

    dialogVisible.value = false;
    loadData();
  } catch (error) {
    if (error.errorFields) {
      // 验证失败
      return;
    }
    console.error('提交皮肤失败:', error);
    ElMessage.error('操作失败');
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除皮肤 "${row.skinName}" 吗？`,
      '删除确认',
      { confirmButtonText: '确定删除', cancelButtonText: '取消', type: 'warning' }
    );

    await deleteSkin(row.id);
    ElMessage.success('删除皮肤成功');
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除皮肤失败:', error);
      ElMessage.error('删除失败');
    }
  }
};
</script>

<style scoped>
.skin-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.filter-card,
.table-card {
  border-radius: 8px;
}
.pagination-wrap {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>