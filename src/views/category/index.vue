<template>
  <div class="category-container">
    <AdminPageHeader
      :title="pageMeta.title"
      :description="pageMeta.description"
      :api-hint="pageMeta.apiRef"
    />
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" :model="searchForm" class="form-inline">
        <el-form-item label="分类名称">
          <el-input v-model="searchForm.keyword" placeholder="请输入分类名称" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable>
            <el-option label="显示" value="1" />
            <el-option label="隐藏" value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="openDialog('add')">新增分类</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="分类ID" width="100" align="center" />
        <el-table-column prop="name" label="分类名称" width="200" />
        <el-table-column prop="sortOrder" label="排序权重" width="120" align="center">
          <template #default="scope">
            <el-tag type="info">{{ scope.row.sortOrder }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 1" type="success">显示</el-tag>
            <el-tag v-else type="danger">隐藏</el-tag>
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
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" maxlength="20" show-word-limit />
        </el-form-item>
        <el-form-item label="排序权重" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="999" />
          <div class="el-form-item__tip">数字越大越靠前（与接口说明一致）</div>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">显示</el-radio>
            <el-radio :label="0">隐藏</el-radio>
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
import { getCategoryList, addCategory, updateCategory, deleteCategory } from '@/api/modules/category';
import AdminPageHeader from '@/components/AdminPageHeader.vue'
import { usePageMeta } from '@/composables/usePageMeta'

const pageMeta = usePageMeta()

const searchForm = reactive({ keyword: '', status: '' });
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const page = reactive({ current: 1, size: 10 });

const dialogVisible = ref(false);
const dialogType = ref('add'); // 'add' or 'edit'
const dialogTitle = ref('新增分类');
const formRef = ref(null);

const form = reactive({
  id: null,
  name: '',
  sortOrder: 0,
  status: 1
});

const rules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在1到20个字符', trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序权重', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
};

const loadData = async () => {
  loading.value = true;
  try {
    // 目前后端接口没有分页，先获取全部数据
    const data = await getCategoryList();
    // 假设返回的数据结构为数组
    let list = Array.isArray(data) ? data : (data.records || []);

    // 前端过滤
    let filtered = list;
    if (searchForm.keyword) {
      filtered = filtered.filter(item => item.name && item.name.includes(searchForm.keyword));
    }
    if (searchForm.status !== '') {
      filtered = filtered.filter(item => item.status === parseInt(searchForm.status));
    }

    // 分页处理
    total.value = filtered.length;
    const start = (page.current - 1) * page.size;
    const end = start + page.size;
    tableData.value = filtered.slice(start, end).map(item => ({
      id: item.id,
      name: item.name,
      sortOrder: item.sortOrder || 0,
      status: item.status,
      createTime: item.createTime || ''
    }));
  } catch (error) {
    console.error('加载分类数据失败:', error);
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
  dialogTitle.value = type === 'add' ? '新增分类' : '编辑分类';

  if (type === 'edit' && row) {
    form.id = row.id;
    form.name = row.name;
    form.sortOrder = row.sortOrder;
    form.status = row.status;
  } else {
    form.id = null;
    form.name = '';
    form.sortOrder = 0;
    form.status = 1;
  }

  dialogVisible.value = true;
};

const submitForm = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    const formData = {
      name: form.name,
      sortOrder: form.sortOrder,
      status: form.status
    };

    if (dialogType.value === 'add') {
      await addCategory(formData);
      ElMessage.success('新增分类成功');
    } else {
      await updateCategory(form.id, formData);
      ElMessage.success('修改分类成功');
    }

    dialogVisible.value = false;
    loadData();
  } catch (error) {
    if (error.errorFields) {
      // 验证失败
      return;
    }
    console.error('提交分类失败:', error);
    ElMessage.error('操作失败');
  }
};

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分类 "${row.name}" 吗？`,
      '删除确认',
      { confirmButtonText: '确定删除', cancelButtonText: '取消', type: 'warning' }
    );

    await deleteCategory(row.id);
    ElMessage.success('删除分类成功');
    loadData();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除分类失败:', error);
      ElMessage.error('删除失败');
    }
  }
};
</script>

<style scoped>
.category-container {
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
.el-form-item__tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>