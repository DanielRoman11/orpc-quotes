<script setup lang="ts">
import useStats from "../composables/useStats";
import { formatCurrency } from "@/utils/common";

import "./StatsWidget.css";

const { stats, currencyData, quotesData } = useStats();
</script>

<template>
  <div class="stats-widget__grid">
    <div
      v-if:="stats.length"
      v-for="(stat, index) in stats"
      :key="index"
      class="stats-widget__card"
    >
      <div class="stats-widget__card-header">
        <span class="stats-widget__card-title">{{ stat.title }}</span>
        <span class="stats-widget__icon-wrap">
          <i :class="['pi', stat.icon, 'text-xl!', 'leading-none!']"></i>
        </span>
      </div>

      <div class="stats-widget__value-wrap">
        <div class="stats-widget__value-current">
          {{
            ["Revenue", "Currency Trend"].includes(stat.title) &&
            typeof stat.value.current === "number"
              ? formatCurrency(stat.value.current)
              : stat.value.current
          }}
        </div>
        <div class="stats-widget__value-spacer"></div>

        <div class="stats-widget__value-last">
          {{
            ["Revenue", "Currency Trend"].includes(stat.title) &&
            typeof stat.value.last === "number"
              ? formatCurrency(stat.value.last)
              : stat.value.last
          }}
          Last Month
        </div>
      </div>
    </div>
  </div>
  <div class="stats-widget__charts">
    <div class="stats-widget__chart-col">
      <p-card title="Total Quotes" class="stats-widget__chart-card">
        <Chart
          :type="quotesData.type"
          :data="quotesData.data"
          :options="quotesData.options"
          class="stats-widget__chart"
        />
      </p-card>
    </div>
    <div class="stats-widget__chart-col">
      <p-card title="Total Quotes" class="stats-widget__chart-card">
        <Chart
          :type="currencyData.type"
          :data="currencyData.data"
          :options="currencyData.options"
          class="stats-widget__chart"
        />
      </p-card>
    </div>
  </div>
</template>
