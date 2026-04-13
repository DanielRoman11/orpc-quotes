<script setup lang="ts">
import './HomeView.css'
</script>

<template>
  <div class="home-view">
    <!-- Navbar -->
    <nav class="home-nav">
      <div class="home-nav__container">
        <div class="home-nav__logo">
          <img
            src="https://hidroconsulting.com.co/svg/HidroLogoNoTxt.svg"
            alt="Hidroconsulting"
            class="home-nav__logo-img"
          />
          <span class="home-nav__logo-text">Hidroconsulting</span>
        </div>
        <div class="home-nav__links">
          <a href="#resources" class="home-nav__link">Resources</a>
          <a href="#features" class="home-nav__link">Features</a>
          <router-link to="/login" class="home-nav__cta"> Login </router-link>
        </div>
      </div>
    </nav>

    <!-- Hero Section -->
    <section class="home-hero">
      <div class="home-hero__container">
        <h1 class="home-hero__title">
          Create the quotes<br />
          <span class="home-hero__title-accent">for your clients needs</span>
        </h1>
        <p class="home-hero__subtitle">
          An industrial-grade quote management system designed for precision. Centralize your
          artifacts, automate calculations, and deliver professional quotes in seconds.
        </p>
        <div class="home-hero__actions">
          <router-link to="/login" class="home-btn-primary"> Get Started </router-link>
          <a href="#features" class="home-btn-secondary"> Explore Features </a>
        </div>
      </div>

      <!-- Hero Visual -->
      <div class="home-hero__visual-wrap">
        <div class="home-hero__glow" />
        <div class="home-hero__mock-window">
          <!-- Mock App UI -->
          <div class="home-hero__mock-toolbar">
            <div class="home-hero__mock-dots">
              <div class="home-hero__mock-dot home-hero__mock-dot--red" />
              <div class="home-hero__mock-dot home-hero__mock-dot--yellow" />
              <div class="home-hero__mock-dot home-hero__mock-dot--green" />
            </div>
            <div class="home-hero__mock-url">app.hidroconsulting.com/quotes/create</div>
          </div>
          <div class="home-hero__mock-content">
            <div class="home-hero__mock-sidebar">
              <div class="home-hero__mock-skeleton h-8 w-3/4" />
              <div class="h-32 w-full bg-white/5 rounded-xl border border-white/10" />
              <div class="home-hero__mock-skeleton h-8 w-1/2" />
              <div class="h-32 w-full bg-white/5 rounded-xl border border-white/10" />
            </div>
            <div class="home-hero__mock-main">
              <div class="flex justify-between mb-6">
                <div class="h-6 w-32 bg-white/20 rounded-md" />
                <div class="h-6 w-20 bg-primary/40 rounded-md" />
              </div>
              <div class="space-y-3">
                <div class="h-4 w-full bg-white/10 rounded-md" />
                <div class="h-4 w-full bg-white/10 rounded-md" />
                <div class="h-4 w-2/3 bg-white/10 rounded-md" />
                <div class="h-px w-full bg-white/10 my-4" />
                <div class="flex justify-end">
                  <div class="h-8 w-24 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Feature Grid -->
    <section id="features" class="home-features">
      <div class="home-features__container">
        <div class="home-features__header">
          <h2 class="home-features__title">Built for the modern workflow</h2>
          <p class="home-features__subtitle">
            Everything you need to manage quote artifacts and calculations in one unified canvas.
          </p>
        </div>

        <div class="home-features__grid">
          <!-- Card 1 -->
          <div class="home-feature-card group">
            <div class="home-feature-card__icon-wrap">
              <i class="pi pi-bolt text-xl" />
            </div>
            <h3 class="home-feature-card__title">Lightning Fast</h3>
            <p class="home-feature-card__text">
              Generate complex quotes in seconds with pre-defined templates and automated
              calculations.
            </p>
          </div>
          <!-- Card 2 -->
          <div class="home-feature-card group">
            <div class="home-feature-card__icon-wrap">
              <i class="pi pi-cloud-upload text-xl" />
            </div>
            <h3 class="home-feature-card__title">Cloud Centralized</h3>
            <p class="home-feature-card__text">
              All quote artifacts are linked directly to Google Drive, ensuring a single source of
              truth.
            </p>
          </div>
          <!-- Card 3 -->
          <div class="home-feature-card group">
            <div class="home-feature-card__icon-wrap">
              <i class="pi pi-shield text-xl" />
            </div>
            <h3 class="home-feature-card__title">Secure Access</h3>
            <p class="home-feature-card__text">
              Enterprise-grade security with Google OAuth, keeping your sensitive quote data
              protected.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Pricing Section -->
    <section class="home-pricing">
      <div class="home-pricing__container">
        <h2 class="home-pricing__title">Simple. Transparent.</h2>
        <div class="home-pricing__card-wrap">
          <div class="home-pricing__card">
            <div class="home-pricing__info">
              <span class="home-pricing__badge">Enterprise</span>
              <h3 class="home-pricing__title">Internal Staff Plan</h3>
              <p class="home-pricing__description">
                Full access to all quote management tools, artifact centralization, and team
                collaboration.
              </p>
            </div>
            <div class="home-pricing__price-wrap">
              <div class="home-pricing__price">Included</div>
              <router-link to="/login" class="home-btn-primary inline-block">
                Access System
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer CTA -->
    <footer class="home-footer">
      <div class="home-footer__container">
        <div class="home-footer__logo">
          <img
            src="https://hidroconsulting.com.co/svg/HidroLogoNoTxt.svg"
            alt="Hidroconsulting"
            class="home-footer__logo-img"
          />
          <span class="home-footer__logo-text">Hidroconsulting</span>
        </div>
        <div class="home-footer__socials">
          <a
            href="https://linkedin.com/in/danielroman-"
            target="_blank"
            class="home-footer__social-link"
          >
            <i class="pi pi-linkedin" />
          </a>
          <a
            href="https://github.com/danielroman11"
            target="_blank"
            class="home-footer__social-link"
          >
            <i class="pi pi-github" />
          </a>
          <a href="https://daker.dev" target="_blank" class="home-footer__social-link">
            <i class="pi pi-globe" />
          </a>
        </div>
        <div class="home-footer__copy">&copy; 2026 Hidroconsulting. All rights reserved.</div>
      </div>
    </footer>
  </div>
</template>
