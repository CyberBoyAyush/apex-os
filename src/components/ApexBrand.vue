<template>
	<button class="ember-brand" type="button" aria-haspopup="dialog" @click="$refs.apex.showModal()">
		<img src="/apex.svg" alt="" width="34" height="44">
		Apex OS
		<span v-if="$demo" class="demo-tag" :title="$t('Demo: nothing here is real, and nothing you do leaves this browser.')">Demo</span>
	</button>
	<dialog ref="apex" class="apex-stage" aria-label="Apex OS" @click="$refs.apex.close()">
		<button type="button" :aria-label="$t('Close')" autofocus><X :size="24" /></button>
		<div class="apex-lettering" aria-hidden="true"><span>AP</span><span>EX</span></div>
		<img src="/apex.svg#mog" alt="Apex OS">
	</dialog>
</template>

<script setup>
import { X } from 'lucide-vue-next'
</script>
