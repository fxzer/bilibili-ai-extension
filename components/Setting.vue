<template>
  <el-form :model="config" label-width="auto">
    <el-form-item label="供应商">
      <el-select
        v-model="selectedProviderId"
        placeholder="请选择供应商"
        @change="handleProviderChange"
        style="width: 100%"
      >
        <el-option
          v-for="provider in providers"
          :key="provider.id"
          :label="provider.name"
          :value="provider.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="Base URL">
      <el-input v-model="config.apiUrl" placeholder="自动填充或手动输入" />
    </el-form-item>

    <el-form-item label="密钥">
      <el-input
        v-model="config.apiKey"
        type="password"
        autocomplete="off"
        placeholder="自动填充或手动输入"
      />
    </el-form-item>

    <el-form-item label="模型">
      <el-select
        v-model="config.model"
        placeholder="请先选择供应商"
        filterable
        :disabled="!selectedProviderId"
        style="width: 100%"
      >
        <el-option
          v-for="model in availableModels"
          :key="model"
          :label="model"
          :value="model"
        />
      </el-select>
    </el-form-item>

    <div class="center">
      <el-button type="primary" @click="onSubmit">保存</el-button>
    </div>
  </el-form>
</template>

<script lang="ts" setup>
import { useSeting } from "@/hooks/use-seting";
import type { Provider } from "@/type/index";
import { ElMessage } from "element-plus";

const emit = defineEmits(["submit"]);
const { globalData: config, setGlobalData, getGlobalData } = useSeting();

const providers = ref<Provider[]>([]);
const selectedProviderId = ref("");
const availableModels = ref<string[]>([]);

// 加载供应商列表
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
    console.error("加载供应商列表失败:", error);
    providers.value = [];
  }
};

// 选择供应商时填充配置和模型列表
const handleProviderChange = (providerId: string) => {
  const provider = providers.value.find((p) => p.id === providerId);
  if (provider) {
    config.apiUrl = provider.baseUrl;
    config.apiKey = provider.apiKey;
    availableModels.value = provider.models || [];
    // 如果当前模型不在可用列表中，清空模型选择
    if (!availableModels.value.includes(config.model)) {
      config.model = "";
    }
  } else {
    availableModels.value = [];
    config.model = "";
  }
};

const onSubmit = () => {
  if (!config.apiUrl || !config.apiKey || !config.model) {
    ElMessage.warning("请填写完整配置");
    return;
  }
  setGlobalData(config);
  ElMessage.success("保存成功");
  emit("submit");
};

// 初始化
getGlobalData();
loadProviders();
</script>
<script lang="ts">
// 导出组件名用于引用
export default {
  name: "Setting",
};
</script>
<style scoped>
.center {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
