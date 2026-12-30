<template>
	<Teleport to="body">
		<b-modal :model-value="isActive" :aria-label="$t('Settings')" aria-role="dialog" aria-modal
			:can-cancel="['escape', 'outside']" :destroy-on-hide="false" trap-focus scroll="clip"
			custom-class="settings-dialog" animation="fade1" width="100%" @close="close">
			<div class="settings-window touch-targets">
				<slot />
			</div>
		</b-modal>
	</Teleport>
</template>

<script setup>
import { ref } from 'vue'

// Keep the rows mounted: returning from a child window restores the original control.
const emit = defineEmits(['activeChange'])
const isActive = ref(false)
let opener

function close() {
	isActive.value = false
	emit('activeChange', false)
	opener?.focus?.({ preventScroll: true })
}

function toggle() {
	if (isActive.value)
		return close()
	opener = document.activeElement
	isActive.value = true
	emit('activeChange', true)
}

defineExpose({ isActive, toggle, close })
</script>
