import "@/assets/styles/main.css";

import { createApp } from "vue";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import { createPinia } from "pinia";

import App from "./App.vue";
import { router } from "./router";
import { setupPrimeVue } from "./plugins/primevue";

const app = createApp(App);
const queryClient = new QueryClient();

app.use(createPinia());
app.use(VueQueryPlugin, { queryClient });
setupPrimeVue(app);
app.use(router);

app.mount("#app");
