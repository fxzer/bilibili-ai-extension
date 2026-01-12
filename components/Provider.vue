<template>
  <div class="provider-container">
    <el-button type="primary" @click="handleAdd" style="margin-bottom: 16px">
      新增供应商
    </el-button>

    <el-table :data="providers" border stripe>
      <el-table-column prop="name" label="供应商名称" width="150" />
      <el-table-column prop="baseUrl" label="Base URL" />
      <el-table-column prop="models" label="模型列表" width="200">
        <template #default="{ row }">
          <el-tag
            v-for="(model, index) in row.models?.slice(0, 3)"
            :key="index"
            size="small"
            style="margin: 2px"
          >
            {{ model }}
          </el-tag>
          <span v-if="row.models?.length > 3">
    +{{ row.models.length - 3 }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="apiKey" label="API Key" show-overflow-tooltip />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button link type="danger" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑供应商' : '新增供应商'"
      width="500"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100">
        <el-form-item label="供应商名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入供应商名称" />
        </el-form-item>
        <el-form-item label="Base URL" prop="baseUrl">
          <el-input v-model="form.baseUrl" placeholder="请输入 Base URL" />
        </el-form-item>
        <el-form-item label="API Key" prop="apiKey">
          <el-input
            v-model="form.apiKey"
            type="password"
            autocomplete="off"
            placeholder="请输入 API Key"
            show-password
          />
        </el-form-item>
        <el-form-item label="模型列表" prop="models">
          <el-input
            v-model="form.modelsInput"
            type="textarea"
            :rows="4"
            placeholder="请输入模型列表，多个模型用英文逗号或换行符分隔&#10;例如：&#10;gpt-4, gpt-3.5-turbo&#10;或&#10;gpt-4&#10;gpt-3.5-turbo"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { Provider } from "@/type/index";
import { ElMessage } from "element-plus";

const providers = ref<Provider[]>([]);
const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref();
const editId = ref("");

const form = reactive({
  name: "",
  baseUrl: "",
  apiKey: "",
  modelsInput: "",
});

const rules = {
  name: [{ required: true, message: "请输入供应商名称", trigger: "blur" }],
  baseUrl: [{ required: true, message: "请输入 Base URL", trigger: "blur" }],
  apiKey: [{ required: true, message: "请输入 API Key", trigger: "blur" }],
  modelsInput: [{ required: true, message: "请输入模型列表", trigger: "blur" }],
};

// 解析模型输入（支持逗号和换行符分隔）
const parseModels = (input: string): string[] => {
  if (!input) return [];
  // 替换换行符为逗号，然后分割
  const normalized = input.replace(/[\n\r]+/g, ",");
  // 按逗号分割，去除空白，过滤空值
  return normalized
    .split(",")
    .map((m) => m.trim())
    .filter((m) => m.length > 0);
};

// 从数组转换为输入格式
const modelsToInput = (models: string[] = []): string => {
  return models.join(", ");
};

// 从 chrome.storage.sync 加载供应商数据
const loadProviders = async () => {
  try {
    const result = await chrome.storage.sync.get("providers");
    const loadedData = result.providers;
    // 确保是数组，兼容旧数据
    providers.value = Array.isArray(loadedData) ? loadedData : [];
    // 为没有 models 字段的旧数据添加空数组
    providers.value = providers.value.map((p) => ({
      ...p,
      models: Array.isArray(p.models) ? p.models : [],
    }));
  } catch (error) {
    console.error("加载供应商数据失败:", error);
    providers.value = [];
  }
};

// 保存供应商数据到 chrome.storage.sync
const saveProviders = async (data: Provider[]) => {
  try {
    await chrome.storage.sync.set({ providers: data });
    ElMessage.success(isEdit.value ? "编辑成功" : "新增成功");
  } catch (error) {
    console.error("保存供应商数据失败:", error);
    ElMessage.error("保存失败");
  }
};

const handleAdd = () => {
  isEdit.value = false;
  form.name = "";
  form.baseUrl = "";
  form.apiKey = "";
  form.modelsInput = "";
  dialogVisible.value = true;
};

const handleEdit = (row: Provider) => {
  isEdit.value = true;
  editId.value = row.id;
  form.name = row.name;
  form.baseUrl = row.baseUrl;
  form.apiKey = row.apiKey;
  form.modelsInput = modelsToInput(row.models);
  dialogVisible.value = true;
};

const handleDelete = (row: Provider) => {
  ElMessageBox.confirm("确定要删除该供应商吗?", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(() => {
      providers.value = providers.value.filter((p) => p.id !== row.id);
      saveProviders(providers.value);
      ElMessage.success("删除成功");
    })
    .catch(() => {});
};

const handleSubmit = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      const models = parseModels(form.modelsInput);
      if (models.length === 0) {
        ElMessage.warning("请至少输入一个模型");
        return;
      }

      if (isEdit.value) {
        const index = providers.value.findIndex((p) => p.id === editId.value);
        if (index !== -1) {
          providers.value[index] = {
            id: editId.value,
            name: form.name,
            baseUrl: form.baseUrl,
            apiKey: form.apiKey,
            models,
          };
        }
      } else {
        providers.value.push({
          id: Date.now().toString(),
          name: form.name,
          baseUrl: form.baseUrl,
          apiKey: form.apiKey,
          models,
        });
      }
      saveProviders(providers.value);
      dialogVisible.value = false;
    }
  });
};

onMounted(() => {
  loadProviders();
});
</script>

<style scoped>
.provider-container {
  padding: 16px;
}

/* 固定 textarea 高度，防止自动增高 */
.provider-container :deep(.el-textarea__inner) {
  min-height: 88px !important;
  resize: none;
}
</style>
