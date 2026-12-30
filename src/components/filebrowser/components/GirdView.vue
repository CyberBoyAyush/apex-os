<template>
	<div id="select-container"
		:class="containerHeight"
		class="scroll-container scrollbars-light is-relative w-full"
		@contextmenu.prevent="openContextMenu"
		@mousedown.left.prevent="onDragSelectionStart">
		<!-- Empty Content Slot Start -->
		<div v-if="listData.length == 0 && !isLoading"
			class="is-flex is-align-items-center is-justify-content-center empty-container">
			<slot></slot>
		</div>
		<!-- Empty Content Slot End -->
		<div class="content-components select-parent">
			<div id="card-container" class="card-container">
				<template v-for="(item, index) in listData" :key="item.path">
					<h3 v-if="index === 0 || item.is_dir !== listData[index - 1].is_dir" class="file-group">
						{{ $t(item.is_dir ? 'Folders' : 'Files') }}
						<span>{{ item.is_dir ? folderCount : listData.length - folderCount }}</span>
					</h3>
					<div :data-rel="index" :style="colStyle" class="grid-card rdata selectable" :class="{ 'is-folder': item.is_dir }">
						<div class="file-card">
							<div :data-rel="index" class="file-card-item" @mousedown.stop="">
								<div class="node-card-container">
									<div :class="{ active: item.isSelected }" class="outer-wrapper">
										<div :class="{ isCutting: getCardState(item) }"
											class="node-card is-unselectable" role="button" tabindex="0" :title="item.path"
											@keydown.enter.prevent="onCardClick($event, item, index)"
											@keydown.space.prevent="handleCtrlClick(index)"
											@click.stop="onCardClick($event, item, index)"
											@contextmenu.prevent="openContextMenu($event, item)">
											<div class="cover">
												<icon-container :item="item"></icon-container>
											</div>
											<div class="info">
												<p class="title">{{ item.name }}</p>
												<p class="desc">{{ item.is_dir ? dateFmt(item.date) : renderSize(item.size) }}</p>
											</div>
										</div>

										<!-- CheckBox Start -->
										<b-field :class="{ show: isMobile || item.isSelected }"
											class="checkbox-container is-flex">
											<b-checkbox v-model="item.isSelected" :aria-label="item.name"
												size="is-small"
												@update:model-value="handleCheckboxInput($event, index)"></b-checkbox>
										</b-field>
										<!-- CheckBox End -->

										<action-button :class="{ show: isMobile }" @click.stop="openContextMenu($event, item)" />
									</div>
								</div>
							</div>
						</div>
					</div>
				</template>
			</div>
			<!-- SelectDivLayer Start -->
			<div v-show="isShowSeBox" id="selection"></div>
			<!-- SelectDivLayer End -->
		</div>

		<!-- Context Menu Start -->
		<!-- eslint-disable-next-line vue/no-unused-refs -- opened by mixins/mixin.js -->
		<context-menu ref="ctxMenu" @reload="$emit('reload')"></context-menu>
		<!-- Context Menu End -->
	</div>
</template>

<script>
import ListViewMixin from '@/mixins/ListViewMixin'
import { mixin } from '@/mixins/mixin'
import ActionButton from './ActionButton.vue'
import ContextMenu from './ContextMenu.vue'
import IconContainer from './IconContainer.vue'

export default {
	name: 'gird-view',
	components: {
		ActionButton,
		ContextMenu,
		IconContainer,
	},
	mixins: [mixin, ListViewMixin],
	data() {
		return {
			cols: 1,
			colStyle: {
				width: '33.3333%',
			},
			isGird: true,
		}
	},
	computed: {
		CARD_WIDTH() {
			return this.isMobile ? 136 : 182
		},
		folderCount() {
			return this.listData.filter(item => item.is_dir).length
		},
		containerHeight() {
			return this.isMobile ? 'mobile-height' : ''
		},
	},
	created() {
		this.CARD_CONTAINER = 'card-container'
		this.SELECT_BOX = 'selection'
		this.PARENT_BOX = 'select-container'
		this.SELECT_ITEM = '.file-card-item'
		this.M_WIDTH = 768
	},
}
</script>
