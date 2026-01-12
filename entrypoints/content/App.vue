<template>
  <div>
    <Transition name="toast">
      <div v-if="toast.show" class="toast" :class="toast.type">
        {{ toast.message }}
      </div>
    </Transition>
  </div>
</template>
<script setup lang="ts">
import {
  onOpenSidepanel,
  sendVideoContent,
  getCache,
  getSeekToTime,
} from "@/messags/messaging";
import { getVideoInfo } from "@/api/bilibili";
import { type VideoContent } from "@/api/bilibili";
import type { CacheData } from "@/type/index";

let videoInfo: VideoContent | undefined;
let cacheData: CacheData = {};

const toast = reactive({
  show: false,
  message: "",
  type: "warning",
});

const showToast = (message: string, type: "warning" | "error" = "warning") => {
  toast.message = message;
  toast.type = type;
  toast.show = true;
  setTimeout(() => {
    toast.show = false;
  }, 3000);
};

onOpenSidepanel(async () => {
  if (!videoInfo) {
    videoInfo = await getVideoInfo();
    if (!videoInfo) {
      showToast(
        "读取不到视频信息，请登录bilibili，如果已登录，那是真的读取不到视频信息"
      );
      return;
    }
  }
  sendVideoContent({
    videoContent: videoInfo,
    data: cacheData,
  });
});

getCache(({ data }) => {
  cacheData = Object.assign({}, cacheData, data);
});

getSeekToTime((time) => {
  const video = document.querySelector("video");
  if (video) {
    video.currentTime = time;
    video.play();
  }
});
</script>

<style scoped>
.toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 20px;
  border-radius: 4px;
  color: #fff;
  font-size: 14px;
  z-index: 100000;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  max-width: 400px;
  text-align: center;
}

.toast.warning {
  background-color: #e6a23c;
}

.toast.error {
  background-color: #f56c6c;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px);
}
</style>
