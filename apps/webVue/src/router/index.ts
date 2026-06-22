import { useAuth } from "@/stores/auth";
import { createRouter, createWebHistory } from "vue-router";
import GoogleCallbackView from "@/views/auth/GoogleCallbackView.vue";
import LoginView from "@/views/auth/LoginView.vue";
import QuotesListView from "@/views/quotes/QuotesListView.vue";
import HomeView from "@/views/home/HomeView.vue";
import CreateQuoteView from "@/views/quotes/CreateQuote/CreateQuoteView.vue";

const routes = [
  {
    path: "/login",
    component: LoginView,
    meta: { public: true, shell: false },
  },
  {
    path: "/auth/google/callback",
    component: GoogleCallbackView,
    meta: { public: true, shell: false },
  },
  { path: "/", component: HomeView, meta: { public: true, shell: false } },
  { path: "/quotes", component: QuotesListView },
  { path: "/quotes/create", component: CreateQuoteView },
  { path: "/quotes/edit/:id", component: CreateQuoteView },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const { isAuthenticated, restoreSession } = useAuth();
  await restoreSession();

  const isPublicRoute = Boolean(to.meta.public);

  if (!isPublicRoute && !isAuthenticated.value) {
    return {
      path: "/login",
      query: { redirect: to.fullPath },
    };
  }

  if (isPublicRoute && isAuthenticated.value && to.path === "/login") {
    const redirect =
      typeof to.query.redirect === "string" && to.query.redirect.startsWith("/")
        ? to.query.redirect
        : "/quotes";

    return redirect;
  }

  return true;
});
