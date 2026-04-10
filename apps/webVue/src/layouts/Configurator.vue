<script setup>
import { useLayout } from "@/stores/layout";
import "./Configurator.css";

const { primaryColors, surfaces, primary, surface, isDarkMode, updateColors } =
  useLayout();
</script>

<template>
  <div class="configurator-main-container">
    <div class="configurator-inner-container">
      <div>
        <span class="config-title">Primary</span>
        <div class="config-colors">
          <button
            v-for="pc of primaryColors"
            :key="pc.name"
            type="button"
            :title="pc.name"
            :class="[
              'default-action-button',
              { 'default-action-button--active': primary === pc.name },
            ]"
            :style="{ backgroundColor: pc.palette['500'] }"
            @click="updateColors('primary', pc.name)"
          />
        </div>
      </div>
      <div>
        <span class="config-title">Surface</span>
        <div class="config-colors">
          <button
            v-for="s of surfaces"
            :key="s.name"
            type="button"
            :title="s.name"
            :class="[
              'default-action-button',
              {
                'default-action-button--active': surface
                  ? surface === s.name
                  : isDarkMode
                    ? s.name === 'zinc'
                    : s.name === 'slate',
              },
            ]"
            :style="{ backgroundColor: s.palette['500'] }"
            @click="updateColors('surface', s.name)"
          />
        </div>
      </div>

      <div class="configurator-summary">
        <span class="config-summary-label">Theme preview</span>
        <div class="config-summary-chip-row">
          <span class="config-summary-chip">Primary: {{ primary }}</span>
          <span class="config-summary-chip"
            >Surface: {{ surface || (isDarkMode ? "zinc" : "slate") }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>
