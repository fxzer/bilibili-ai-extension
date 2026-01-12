import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import { openSidepanel } from "@/messags/messaging";

createApp(App).mount("#app");
openSidepanel();
