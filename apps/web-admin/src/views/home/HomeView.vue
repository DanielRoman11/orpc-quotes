<script setup lang="ts">
import { Button } from "@/components/ui/button"
import {
  Sparkles,
  CloudUpload,
  ShieldCheck,
  FilePenLine,
  MessageSquareShare,
  Rocket,
  Linkedin,
  Github,
  Globe,
  ArrowRight,
} from "lucide-vue-next"
import "./HomeView.css"
</script>

<template>
  <div class="landing">
    <!-- Nav -->
    <nav class="landing-nav">
      <div class="landing-nav__inner">
        <div class="landing-nav__logo">
          <img src="/QuoterLogo.webp" alt="Quoter" class="landing-nav__logo-img" />
          <span class="landing-nav__logo-text">Quoter</span>
        </div>
        <div class="landing-nav__links">
          <a href="#how" class="landing-nav__link">How it works</a>
          <a href="#features" class="landing-nav__link">Features</a>
          <router-link to="/login">
            <Button variant="default" size="lg" class="!h-8 !px-4 !text-xs font-medium">
              Login
            </Button>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- Hero -->
    <section class="landing-hero">
      <div class="landing-hero__glow" />
      <div class="landing-hero__container">
        <h1 class="landing-hero__title">
          Build better<br />
          quotes, faster
        </h1>
        <p class="landing-hero__subtitle">
          The industrial-grade quote management platform trusted by
          precision-driven teams. Centralize artifacts, automate calculations,
          and deliver professional quotes in seconds.
        </p>
        <div class="landing-hero__actions">
          <router-link to="/login">
            <Button
              variant="default"
              size="lg"
              class="!h-10 !px-6 !text-sm font-medium"
            >
              Get Started
              <ArrowRight class="size-4" />
            </Button>
          </router-link>
          <a href="#how">
            <Button
              variant="secondary"
              size="lg"
              class="!h-10 !px-6 !text-sm font-medium"
            >
              How it works
            </Button>
          </a>
        </div>
      </div>

      <!-- Hero Mockup -->
      <div class="landing-hero__mockup-wrap">
        <div class="landing-hero__mockup">
          <div class="landing-hero__mockup-bar">
            <div class="landing-hero__mockup-dots">
              <div class="landing-hero__mockup-dot landing-hero__mockup-dot--red" />
              <div class="landing-hero__mockup-dot landing-hero__mockup-dot--yellow" />
              <div class="landing-hero__mockup-dot landing-hero__mockup-dot--green" />
            </div>
            <div class="landing-hero__mockup-url">app.quoter.com/quotes/create</div>
          </div>
          <div class="landing-hero__mockup-body">
            <div class="landing-hero__mockup-sidebar">
              <div class="landing-hero__mockup-skeleton h-8 w-3/4" />
              <div class="h-32 w-full bg-white/[0.03] rounded-xl border border-white/[0.04]" />
              <div class="landing-hero__mockup-skeleton h-8 w-1/2" />
              <div class="h-32 w-full bg-white/[0.03] rounded-xl border border-white/[0.04]" />
            </div>
            <div class="landing-hero__mockup-main">
              <div class="flex justify-between mb-5">
                <div class="h-5 w-32 bg-white/20 rounded-md" />
                <div class="h-5 w-20 bg-primary/30 rounded-md" />
              </div>
              <div class="space-y-3">
                <div class="h-4 w-full bg-white/[0.07] rounded-md" />
                <div class="h-4 w-full bg-white/[0.07] rounded-md" />
                <div class="h-4 w-2/3 bg-white/[0.07] rounded-md" />
                <div class="h-px w-full bg-white/[0.04] my-4" />
                <div class="flex justify-end">
                  <div class="h-8 w-24 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section id="how" class="landing-how">
      <div class="landing-how__inner">
        <div class="landing-how__header">
          <h2 class="landing-how__title">
            From blank page to delivered quote
          </h2>
          <p class="landing-how__subtitle">
            Three steps to turn a client request into a polished, professional quote.
          </p>
        </div>

        <div class="landing-how__grid">
          <!-- Step 1 -->
          <div class="landing-how__card">
            <div class="landing-how__step">1</div>
            <h3 class="landing-how__card-title">Create</h3>
            <p class="landing-how__card-text">
              Draft quotes with AI-assisted generation. Add items, set prices,
              and attach relevant files — all in one place.
            </p>
            <div class="landing-how__connector" />
          </div>

          <!-- Step 2 -->
          <div class="landing-how__card">
            <div class="landing-how__step">2</div>
            <h3 class="landing-how__card-title">Collaborate</h3>
            <p class="landing-how__card-text">
              Share drafts with your team, review line items, and make
              adjustments before anything goes out the door.
            </p>
            <div class="landing-how__connector" />
          </div>

          <!-- Step 3 -->
          <div class="landing-how__card relative">
            <div class="landing-how__step">3</div>
            <h3 class="landing-how__card-title">Deliver</h3>
            <p class="landing-how__card-text">
              Send the final quote with all artifacts attached. Google Drive
              keeps every file linked and versioned.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section id="features" class="landing-features">
      <div class="landing-features__inner">
        <div class="landing-features__header">
          <h2 class="landing-features__title">
            Precision in every detail
          </h2>
          <p class="landing-features__subtitle">
            Everything you need to manage quote artifacts and calculations in
            one unified canvas.
          </p>
        </div>

        <div class="landing-features__grid">
          <!-- Feature 1: AI Generation -->
          <div class="landing-features__block">
            <div class="landing-features__content">
              <div class="landing-features__block-title">
                AI-Powered Generation
              </div>
              <div class="landing-features__block-text">
                Skip the blank canvas. Generate complex quote structures and
                item lists in seconds with integrated AI. Describe what you
                need, and Quoter builds the foundation.
              </div>
            </div>
            <div class="landing-features__visual">
              <Sparkles class="size-10 text-primary/40" />
            </div>
          </div>

          <!-- Feature 2: Cloud Centralized -->
          <div class="landing-features__block">
            <div class="landing-features__content md:order-2">
              <div class="landing-features__block-title">
                Cloud Centralized
              </div>
              <div class="landing-features__block-text">
                All quote artifacts are linked directly to Google Drive, ensuring
                a single source of truth. Invoices, specifications, calculations
                — everything stays attached to the right quote.
              </div>
            </div>
            <div class="landing-features__visual">
              <CloudUpload class="size-10 text-primary/40" />
            </div>
          </div>

          <!-- Feature 3: Secure Access -->
          <div class="landing-features__block">
            <div class="landing-features__content">
              <div class="landing-features__block-title">
                Secure Access
              </div>
              <div class="landing-features__block-text">
                Enterprise-grade security with Google OAuth, keeping your
                sensitive quote data protected. Role-based access ensures the
                right people see the right information.
              </div>
            </div>
            <div class="landing-features__visual">
              <ShieldCheck class="size-10 text-primary/40" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer CTA -->
    <footer class="landing-footer">
      <div class="landing-footer__inner">
        <h2 class="landing-footer__title">
          Ready to streamline your quotes?
        </h2>
        <p class="landing-footer__text">
          Get started in minutes. No setup fees, no complex onboarding — just
          a better way to manage quotes.
        </p>
        <div class="landing-footer__action">
          <router-link to="/login">
            <Button
              variant="default"
              size="lg"
              class="!h-11 !px-8 !text-sm font-medium"
            >
              Get Started
              <ArrowRight class="size-4" />
            </Button>
          </router-link>
        </div>

        <div class="landing-footer__bar">
          <div class="landing-footer__brand">
            <img src="/QuoterLogo.webp" alt="Quoter" class="landing-footer__brand-img" />
            <span class="landing-footer__brand-text">&copy; 2026 Quoter. All rights reserved.</span>
          </div>
          <div class="landing-footer__socials">
            <a
              href="https://linkedin.com/in/danielroman-"
              target="_blank"
              class="landing-footer__social-link"
            >
              <Linkedin class="size-4" />
            </a>
            <a
              href="https://github.com/danielroman11"
              target="_blank"
              class="landing-footer__social-link"
            >
              <Github class="size-4" />
            </a>
            <a
              href="https://daker.dev"
              target="_blank"
              class="landing-footer__social-link"
            >
              <Globe class="size-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
