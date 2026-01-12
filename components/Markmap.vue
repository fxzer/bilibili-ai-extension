<template>
  <el-row
    v-loading="isLoading"
    element-loading-text="生成中..."
    element-loading-background="rgba(255, 255, 255, 0)"
    :gutter="24"
    class="container"
  >
    <el-col :span="24" class="output-panel">
      <div class="svg-container">
        <svg fill="white" ref="svgRef" class="markmap-svg"></svg>
      </div>
      <div class="controls">
        <el-button @click="zoomIn">放大</el-button>
        <el-button @click="zoomOut">缩小</el-button>
        <el-button @click="editText">编辑</el-button>
        <el-button @click="fitToScreen">适应屏幕</el-button>
        <el-button :loading="isLoading" @click="regenerate">重新生成</el-button>
        <el-button @click="onSave">下载</el-button>
      </div>
    </el-col>
  </el-row>

  <el-dialog
    v-model="dialogFormVisible"
    title="生成思维导图"
    width="500"
    :show-close="false"
    :close-on-click-modal="false"
  >
    <el-input
      v-model="newestMessages"
      type="textarea"
      :rows="20"
      resize="none"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false"> 取消 </el-button>
        <el-button :loading="isLoading" type="primary" @click="update">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { type VideoContent } from "@/api/bilibili";
import type { MessageData } from "@/type/index";
import { Transformer } from "markmap-lib";
import { Markmap } from "markmap-view";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import { sendAIMessage, sendCache } from "@/messags/messaging";
import { ElMessage } from "element-plus";

const props = defineProps<{
  videoInfo: VideoContent | undefined;
}>();

const transformer = new Transformer();
const newestMessages = ref("");
const markmap = ref();
const svgRef = ref<HTMLElement>();
const isLoading = ref(false);
const dialogFormVisible = ref(false);

const onGenerateMessage = ({ type, data }: MessageData) => {
  if (type !== "MindMap") return;
  const { messages, isEnd, error } = data || {};
  if (error && error !== undefined && error !== null) {
    newestMessages.value = error as string;
    isLoading.value = false;
    return;
  }
  if (!isEnd && messages) {
    isLoading.value = true;
    dialogFormVisible.value = true;
    newestMessages.value = messages;
    return;
  }
  if (messages && isEnd === true) {
    newestMessages.value = messages;
    isLoading.value = false;
    cacheData();
    return;
  }
};

const regenerate = () => {
  dialogFormVisible.value = true;
  newestMessages.value = "";
  clear();
  isLoading.value = true;
  sendAIMessage("MindMap", props.videoInfo);
};

const update = () => {
  // 更新思维导图渲染
  const values = newestMessages.value.match(/\`\`\`markdown([\s\S]*?)\`\`\`/);
  const text = values && values[1] ? values[1] : newestMessages.value;
  const { root } = transformer.transform(text);
  dialogFormVisible.value = false;
  markmap.value.setData(root);
  setTimeout(() => {
    fitToScreen();
  }, 1000);
};

const zoomIn = () => markmap.value.rescale(1.25);

const zoomOut = () => markmap.value.rescale(0.8);

const fitToScreen = () => markmap.value.fit();

const clear = () => {
  const { root } = transformer.transform("");
  markmap.value.setData(root);
};

const onSave = async () => {
  if (!svgRef.value) return;
  await fitToScreen();
  const dataUrl = await htmlToImage
    .toCanvas(svgRef.value, {
      pixelRatio: window.devicePixelRatio * 4,
      backgroundColor: "#fff",
    })
    .then((canvas) => canvas.toDataURL())
    .then((url) => {
      return url;
    })
    .catch(function (error) {
      console.error("oops, something wents wrong!", error);
    });

  if (dataUrl) {
    saveAs(dataUrl, "pastking.png");
  }
};

const editText = () => {
  dialogFormVisible.value = true;
};

const initData = (
  videoInfo?: VideoContent,
  data?: {
    newestMessages?: string;
  }
) => {
  if (newestMessages.value) return;
  if (data?.newestMessages) {
    newestMessages.value = data.newestMessages;
    dialogFormVisible.value = true;
    return;
  }

  if (videoInfo) {
    sendAIMessage("MindMap", videoInfo);
    update();
  } else {
    ElMessage.warning("读取不到视频数据");
  }
};

const cacheData = () => {
  sendCache({
    type: "MindMap",
    data: {
      newestMessages: newestMessages.value,
    },
  });
};

onMounted(() => {
  // 初始化markmap思维导图
  markmap.value = Markmap.create(svgRef.value);
});

defineExpose({ onGenerateMessage, initData });
</script>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  box-sizing: border-box;
}

.input-panel {
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.output-panel {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.svg-container {
  position: relative;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.markmap-svg {
  width: 100%;
  height: 100%;
  background-color: #fff;
}

.controls {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  height: 50px;
  margin-top: 10px;
}

.editor-content {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  white-space: pre-wrap;
  font-size: 14px;
color: var(--el-text-color-primary);
  overflow: auto;
}
</style>
