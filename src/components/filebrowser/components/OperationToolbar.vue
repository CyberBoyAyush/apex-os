<template>
	<transition name="up-fade">
		<div class="toolbar-container" v-if="isActive">
			<div class="operation-toolbar is-flex">
				<b-tooltip :label="$t('Download')" type="is-dark">
					<button type="button" :aria-label="$t('Download')" class="toolbar-item" @click.stop="download"><Download :size="19" /></button>
				</b-tooltip>
				<b-tooltip :label="$t('Copy')" type="is-dark">
					<button type="button" :aria-label="$t('Copy')" class="toolbar-item" @click.stop="copy"><Copy :size="19" /></button>
				</b-tooltip>
				<b-tooltip v-if="canChange" :label="$t('Cut')" type="is-dark">
					<button type="button" :aria-label="$t('Cut')" class="toolbar-item" @click.stop="move"><Scissors :size="19" /></button>
				</b-tooltip>
				<b-tooltip v-if="canChange" :label="$t('Delete')" type="is-dark">
					<button type="button" :aria-label="$t('Delete')" class="toolbar-item" @click.stop="remove"><Trash2 :size="19" /></button>
				</b-tooltip>
				<b-tooltip :label="$t('Cancel')" type="is-dark">
					<button type="button" :aria-label="$t('Cancel')" class="toolbar-item" @click.stop="close"><X :size="19" /></button>
				</b-tooltip>
			</div>
		</div>
	</transition>
</template>

<script>
import { Copy, Download, Scissors, Trash2, X } from 'lucide-vue-next'

export default {
	name: 'operation-toolbar',
	components: { Copy, Download, Scissors, Trash2, X },
	props: {
		// what is shown may be changed (an account in a folder it may only read may not)
		canChange: {
			type: Boolean,
			default: true,
		},
		modelValue: Boolean,
	},
	data() {
		return {
			isActive: this.modelValue || false,
		}
	},
	watch: {
		modelValue(value) {
			this.isActive = value
		},
	},
	methods: {
		download() {
			this.$emit('download')
		},
		copy() {
			this.$emit('copy')
		},
		move() {
			this.$emit('move')
		},
		remove() {
			this.$emit('remove')
		},
		close() {
			this.isActive = false
			this.$emit('close')
			this.$emit('update:modelValue', this.isActive)
		},
	},
}
</script>

<style>
</style>
