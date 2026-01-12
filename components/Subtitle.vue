<template>
  <el-scrollbar class="container">
    <div class="item-box" v-for="(item, index) in subtitleResponseBody" :key="index">
      <div class="time-range" @click="handleSeekToTime(item)">
        {{ item.timeRange }}
      </div>
      <div>
        {{ item.content }}
      </div>
    </div>
  </el-scrollbar>
</template>

<script setup lang="ts">
import type { VideoContent, SubtitleResponseItem } from "@/api/bilibili";
import { sendSeekToTime } from "@/messags/messaging";
import { mergeSubtitles } from "@/utils/time";
const props = defineProps<{
  videoInfo: VideoContent | undefined;
}>();

const subtitleResponseBody = computed(() => {
  return mergeSubtitles(props.videoInfo?.subtitleResponseBody || []);
});

const handleSeekToTime = (item: SubtitleResponseItem) => {
  sendSeekToTime(item.from);
};
</script>

<style scoped>
.container {
  width: 100%;
}

.item-box {
  margin: 10px 0;
  font-size: 14px;
  color: #2d3748;
}

.time-range {
  font-size: 14px;
  color: var(--el-text-color-primary);
  cursor: pointer;
}
</style>
