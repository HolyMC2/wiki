<script setup lang="ts">
import { routeProgress } from '@/utils/premiumUx';
</script>

<template>
	<div
		class="muelle-route-bar"
		:class="{ 'is-active': routeProgress.active }"
		aria-hidden="true"
	>
		<div
			class="muelle-route-bar__fill"
			:style="{ transform: `scaleX(${routeProgress.progress})` }"
		/>
	</div>
</template>
