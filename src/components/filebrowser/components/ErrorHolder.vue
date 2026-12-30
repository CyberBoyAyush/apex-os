<!--
 * @Author: Jerryk jerry@icewhale.org
 * @Date: 2023-02-06 19:02:31
 * @LastEditors: Jerryk jerry@icewhale.org
 * @LastEditTime: 2023-02-06 19:33:18
 * @FilePath: /CasaOS-UI/src/components/filebrowser/components/ErrorHolder.vue
 * @Description:
 *
 * Copyright (c) 2023 by IceWhale, All Rights Reserved.
-->
<template>
	<div class="files-placeholder" role="alert">
		<FolderX :size="46" :stroke-width="1.5" aria-hidden="true" />
		<h4>{{ $t(error) }}</h4>
		<button type="button" class="button is-dark" @click="$emit('retry')">{{ $t('Retry') }}</button>
	</div>
</template>

<script>
import { FolderX } from 'lucide-vue-next'

export default {
	name: 'ErrorHolder',
	components: { FolderX },
	props: {
		error: {
			type: String,
			default: '',
		},
	},
	emits: ['retry'],
}
</script>
