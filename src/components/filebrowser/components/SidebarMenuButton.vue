<!--
 * @Author: Jerryk jerry@icewhale.org
 * @Date: 2023-03-14 18:49:49
 * @LastEditors: Jerryk jerry@icewhale.org
 * @LastEditTime: 2023-03-14 20:02:59
 * @FilePath: \CasaOS-UI-0.4.2\src\components\filebrowser\components\SidebarMenuButton.vue
 * @Description:
 *
 * Copyright (c) 2023 by IceWhale, All Rights Reserved.
-->
<template>
	<button v-if="isMobile" id="sidebar-btn" type="button"
		:aria-label="$t('Location')"
		class="file-control"
		@click="handleShowSideBar">
		<b-icon class="picon" icon="menu"></b-icon>
	</button>
</template>

<script>
import events from '@/events/events'
import VueBreakpointMixin from '@/mixins/breakpoint'

export default {
	name: 'sidebar-button',
	mixins: [VueBreakpointMixin],
	methods: {
		handleShowSideBar() {
			this.$EventBus.$emit(events.SHOW_FILES_SIDEBAR)
		},
	},
}
</script>
