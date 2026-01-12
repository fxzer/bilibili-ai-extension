<template>
  <div class="chat-container">
    <div class="chat-messages" ref="messagesContainerRef">
      <div v-if="messagesList.length === 0" class="empty-state">
        <el-empty description="开始对话"></el-empty>
      </div>

      <template v-else>
        <div
          v-for="(message, index) in messagesList"
          :key="index"
          :class="[
            'message-item',
            message.role === 'user' ? 'user-message' : 'ai-message',
          ]"
        >
          <div class="message-box">
            <div class="message-bubble">
              <div
                v-if="message.content"
                class="message-content"
                v-html="formatMessage(message.content)"
              ></div>
              <div v-else class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
            <div class="message-time">
              <template v-if="message.content && message.role === 'assistant'">
                <el-tooltip effect="dark" content="重新生成" placement="top">
                  <el-icon
                    class="icon-btn"
                    :size="14"
                    @click="handleRegenerate"
                  >
                    <Refresh />
                  </el-icon>
                </el-tooltip>
                <el-tooltip
                  effect="dark"
                  :content="isCopied ? '已复制' : '点击复制文本'"
                  placement="top"
                >
                  <el-icon
                    class="icon-btn"
                    :size="14"
                    @click="handleCopy(message.content)"
                  >
                    <DocumentCopy />
                  </el-icon>
                </el-tooltip>
              </template>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div class="chat-input-container">
      <el-input
        v-model="userInput"
        type="textarea"
        autofocus
        :autosize="{ minRows: 1, maxRows: 8 }"
        placeholder="请输入..."
        resize="none"
        class="chat-textarea"
        @keydown="onKeyDown"
        @keyup="onKeyUp"
        @input="adjustHeight"
        ref="textareaRef"
      />

      <div class="input-actions">
        <el-tooltip content="发送" placement="top">
          <el-button
            class="action-button send-button"
            :icon="ArrowUp"
            circle
            @click="sendMessage"
            :disabled="!userInput.trim()"
          />
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { marked } from "marked";
import { type VideoContent } from "@/api/bilibili";
import type { Message, MessageData } from "@/type/index";
import { ArrowUp, DocumentCopy, Refresh } from "@element-plus/icons-vue";
import { sendAIMessage, sendCache } from "@/messags/messaging";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { useEnterSubmit } from "@/hooks/use-enter-submit";
import { ElImage, ElMessage } from "element-plus";

const props = defineProps<{
  videoInfo: VideoContent | undefined;
}>();

const userInput = ref("");
const messagesList = ref<Message[]>([]);
const isLoading = ref(false);
const messagesContainerRef = ref<InstanceType<typeof HTMLDivElement>>();
const textareaRef = ref<InstanceType<typeof ElImage>>();
let lastQuestion: Message[] = [];
const { copyToClipboard, isCopied } = useCopyToClipboard();

const onGenerateMessage = ({ type, data }: MessageData) => {
  if (!["SumUp", "Chat"].includes(type)) return;
  const { messages, isEnd, error } = data || {};
  const newestMessages = messagesList.value.at(-1);
  if (!newestMessages) return;
  if (error && error !== undefined && error !== null) {
    newestMessages.content = error as string;
    isLoading.value = false;
    return;
  }
  if (!isEnd && messages) {
    isLoading.value = true;
    newestMessages.content = messages;
    return;
  }
  if (messages && isEnd === true) {
    newestMessages.content = messages;
    isLoading.value = false;
    cacheData();
    scrollToBottom();
    return;
  }
};

const sendMessage = async () => {
  if (!userInput.value.trim() || !props.videoInfo) return;

  const userMessage: Message = {
    role: "user",
    content: userInput.value,
  };
  messagesList.value.push(userMessage);
  userInput.value = "";
  cacheData();
  await scrollToBottom();
  lastQuestion = messagesList.value.slice(-5);
  sendAIMessage(
    "Chat",
    props.videoInfo,
    lastQuestion.map((item) => {
      return {
        role: item.role,
        content: item.content,
      };
    })
  );
  isLoading.value = true;
  messagesList.value.push({
    role: "assistant",
    content: "",
  });
};

const adjustHeight = () => {
  if (textareaRef.value && textareaRef.value.$el) {
    const textarea = textareaRef.value.$el.querySelector("textarea");
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 150);
      textarea.style.height = `${newHeight}px`;
    }
  }
};

const formatMessage = (text: string) => {
  return marked.parse(text);
};

const scrollToBottom = async () => {
  await nextTick();
  if (messagesContainerRef.value) {
    messagesContainerRef.value.scrollTop =
      messagesContainerRef.value.scrollHeight;
  }
};

const summary = (videoInfo: VideoContent) => {
  lastQuestion.push({
    role: "user",
    content: `
         精确提炼内容核心主旨，用一句话的方式明确核心内容。
         智能识別内容主要关键词，更聚焦地掌握文章的重要信息点。
         深入挖掘观点和思想，全面了解内容中的多维度视角。
         以十个关键问题的形式提供内容概览，在短时间内了解其核心内容，要求同时回答对应的问题。
         `,
  });
  sendAIMessage("Chat", videoInfo, lastQuestion);
  isLoading.value = true;
  messagesList.value.push({
    role: "assistant",
    content: "",
  });
};

const handleCopy = (value: string) => {
  copyToClipboard(value, true);
};

const handleRegenerate = () => {
  if (!props.videoInfo) return;
  sendAIMessage(
    "Chat",
    props.videoInfo,
    lastQuestion.map((item) => {
      return {
        role: item.role,
        content: item.content,
      };
    })
  );
  isLoading.value = true;
  messagesList.value.push({
    role: "assistant",
    content: "",
  });
};

const initData = (
  videoInfo?: VideoContent,
  data?: {
    messagesList?: Message[];
    userInput?: string;
  }
) => {
  if (messagesList.value.length) return;
  if (data?.messagesList?.length) {
    messagesList.value = data.messagesList;
    userInput.value = data.userInput || "";
    return;
  }

  if (videoInfo) {
    summary(videoInfo);
  } else {
    ElMessage.warning("读取不到视频数据");
  }
};

const cacheData = () => {
  sendCache({
    type: "Chat",
    data: {
      messagesList: JSON.parse(JSON.stringify(messagesList.value)),
      userInput: userInput.value,
    },
  });
};

const { onKeyDown, onKeyUp } = useEnterSubmit(sendMessage);

watch(
  () => messagesList.value.length,
  () => {
    scrollToBottom();
  }
);

onMounted(() => {
  // 处理输入框初始化样式
  userInput.value = " ";
  setTimeout(() => {
    adjustHeight();
    userInput.value = "";
  }, 100);
});

defineExpose({ onGenerateMessage, initData });
</script>

<style scoped lang="scss">
.chat-container {
  max-width: 100%;
  margin: 0 auto;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 85%;
  scrollbar-width: none;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.message-item {
  display: flex;
  margin-bottom: 16px;
  max-width: 80%;
}

.user-message {
  flex-direction: row-reverse;
  align-self: flex-end;
}

.ai-message {
  align-self: flex-start;
}

.message-box {
  display: flex;
  flex-direction: column;
}

.message-content {
  :deep(*) {
    font-size: 14px;
    word-break: break-all;
    line-height: 1.5;
  }

  :deep(h1) {
    font-size: 2em;
    margin: 6px 0;
  }
  :deep(h2) {
    font-size: 1.8em;
    margin: 6px 0;
  }
  :deep(h3) {
    font-size: 1.6em;
    margin: 6px 0;
  }
  :deep(h4) {
    font-size: 1.4em;
    margin: 6px 0;
  }
  :deep(p) {
    font-size: 1.3em;
    margin: 2px 0;
  }
  :deep(h5),
  :deep(h6) {
    font-size: 1.2em;
    margin: 6px 0;
  }

  :deep(pre) {
    white-space: break-spaces;
    font-size: 14px;
  }
}
.message-bubble {
  padding: 12px 16px;
  border-radius: 18px;
  position: relative;
  word-break: break-word;
}

.user-message .message-bubble {
  background-color: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  border-top-right-radius: 4px;
}

.ai-message .message-bubble {
  background-color: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  border-top-left-radius: 4px;
}

.message-bubble p {
  margin: 0;
}

.message-time {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 4px;
}

.icon-btn {
  margin-left: 5px;
  cursor: pointer;
}

.user-message .message-time {
  margin-right: 8px;
  align-self: flex-end;
}

.ai-message .message-time {
  margin-left: 8px;
}

.chat-input-container {
  width: 100%;
  position: relative;
  margin: 10px auto 10px auto;
  border-radius: 12px;
  background-color: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color-lighter);
  overflow: hidden;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.chat-input-container:focus-within {
  border: 1px solid var(--el-color-primary);
}

.chat-textarea {
  width: 100%;
}

.chat-textarea :deep(.el-textarea__inner) {
  border: none;
  padding: 12px 50px 12px 16px;
  resize: none;
  font-size: 14px;
  line-height: 1.5;
  background-color: transparent;
  box-shadow: none;
  min-height: 24px;
  scrollbar-width: none;
}

.chat-textarea :deep(.el-textarea__inner:focus) {
  box-shadow: none;
}

.input-actions {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  align-items: center;
}

.action-button {
  font-size: 16px;
  color: var(--el-text-color-secondary);
}

.send-button {
  background-color: var(--el-color-primary);
  color: white;
}

.send-button:hover {
  opacity: 0.9;
}

.send-button:disabled {
  background-color: var(--el-disabled-bg-color);
  color: var(--el-disabled-text-color);
}

.typing-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 0;
}

.typing-indicator span {
  height: 8px;
  width: 8px;
  margin: 0 2px;
  background-color: var(--el-text-color-secondary);
  border-radius: 50%;
  display: inline-block;
  opacity: 0.4;
  animation: typing 1.4s infinite both;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0% {
    opacity: 0.4;
    transform: translateY(0);
  }
  50% {
    opacity: 1;
    transform: translateY(-4px);
  }
  100% {
    opacity: 0.4;
    transform: translateY(0);
  }
}

</style>
