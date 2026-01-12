<template>
  <el-tabs v-model="activeName" class="container">
    <el-tab-pane label="字幕" name="Subtitle" class="container">
      <template #label>
        <el-icon :size="16" style="margin-right: 4px"><Clock /></el-icon>
        字幕
      </template>
      <Subtitle :videoInfo="videoInfo" />
    </el-tab-pane>
    <el-tab-pane label="提问" name="Chat" class="container">
      <template #label>
        <el-icon :size="16" style="margin-right: 4px"><ChatLineSquare /></el-icon>
        提问
      </template>
      <Chat :videoInfo="videoInfo" ref="chatRef" />
    </el-tab-pane>
    <el-tab-pane label="思维导图" name="Markmap" class="container">
      <template #label>
        <el-icon :size="16" style="margin-right: 4px"><Compass /></el-icon>
        思维导图
      </template>
      <Markmap :videoInfo="videoInfo" ref="markmapRef" />
    </el-tab-pane>
    <el-tab-pane label="供应商" name="Provider" class="container">
      <template #label>
        <el-icon :size="16" style="margin-right: 4px"><OfficeBuilding /></el-icon>
        供应商
      </template>
      <Provider />
    </el-tab-pane>
    <el-tab-pane label="设置" name="Setting" class="container">
      <template #label>
        <el-icon :size="16" style="margin-right: 4px"><SettingIcon /></el-icon>
        设置
      </template>
      <Setting @submit="handleSubmit" />
    </el-tab-pane>
  </el-tabs>
</template>

<script setup lang="ts">
import Markmap from "@/components/Markmap.vue";
import Subtitle from "@/components/Subtitle.vue";
import Chat from "@/components/Chat.vue";
import Setting from "@/components/Setting.vue";
import Provider from "@/components/Provider.vue";
import {
  Clock,
  ChatLineSquare,
  Compass,
  Setting as SettingIcon,
  OfficeBuilding,
} from "@element-plus/icons-vue";
import { type VideoContent } from "@/api/bilibili";
import type { MessageData, CacheData } from "@/type/index";
import { getGenerateMD, getVideoContentToSidepanel } from "@/messags/messaging";

const activeName = ref("Chat");
const videoInfo = ref<VideoContent>();
const chatRef = ref<InstanceType<typeof Chat>>();
const markmapRef = ref<InstanceType<typeof Markmap>>();
let cacheData: CacheData | undefined;

const generatedContent = ({ type, data }: MessageData) => {
  if (["SumUp", "Chat"].includes(type)) {
    chatRef.value?.onGenerateMessage({ type, data });
  }

  if (type === "MindMap") {
    markmapRef.value?.onGenerateMessage({ type, data });
  }
};

const handleSubmit = () => {
  chatRef.value?.initData(videoInfo.value, cacheData);
  markmapRef.value?.initData(videoInfo.value, cacheData);
};

getGenerateMD((res) => {
  generatedContent(res);
});

// 获取视频信息和缓存数据
getVideoContentToSidepanel(({ videoContent, data } = {}) => {
  videoInfo.value = videoContent;
  cacheData = data;
  chatRef.value?.initData(videoInfo.value, data);
  markmapRef.value?.initData(videoInfo.value, data);
});
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
}
</style>
