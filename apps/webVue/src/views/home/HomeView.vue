<script setup lang="ts">
import "./HomeView.css";
</script>

<template>
  <div class="home-view">
    <div class="home-view__layout">
      <div class="home-view__content-wrap">
        <div class="home-view__content-inner">
          <div class="home-view__content">
            <h1 class="home-view__title">
              <span class="block">Create the quotes</span>
              <span class="home-view__title-highlight"
                >for your clients needs</span
              >
            </h1>

            <p class="home-view__description">
              Create quotes for your clients and see how they perform. Get
              insights on your clients' satisfaction and identify areas for
              improvement.
            </p>

            <div class="home-view__actions">
              <router-link to="/quotes" class="home-view__action-link">
                <i class="pi pi-book home-view__action-icon"></i>
                <span class="home-view__action-label">View Quotes</span>
              </router-link>
              <router-link
                to="#"
                class="home-view__action-link home-view__action-link--ghost"
              >
                <i class="pi pi-video home-view__action-icon"></i>
                <span class="home-view__action-label">Live Demo</span>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <div class="home-view__media">
        <div class="home-view__overlay" />
        <img
          src="https://fqjltiegiezfetthbags.supabase.co/storage/v1/render/image/public/block.images/blocks/hero/hero-1.png"
          alt="hero-1"
          class="home-view__image"
        />
      </div>
    </div>
  </div>
</template>
