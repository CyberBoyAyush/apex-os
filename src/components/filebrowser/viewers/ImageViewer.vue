<template>
	<div id="image_viewer" class="overlay" @mousemove="onMouseMove" @touchstart="onMouseMove" @touchmove="onMouseMove">
		<header class="modal-card-head">
			<div class="is-flex  is-flex-grow-1 is-flex-shrink-1">
				<!-- Title Start -->
				<h3 class="title is-5 one-line mr-4">{{ currentItem.name }}</h3>
				<!-- Title End -->
			</div>
			<div class="is-flex is-align-items-center is-flex-shrink-0">
				<!-- Download File Button Start -->
				<b-button :label="$t('Download')" :aria-label="$t('Download')" class="mr-2" icon-left="download" rounded size="is-small"
					type="is-primary" @click="download" />
				<!-- Download File Button End -->

				<!-- Close Button Start -->
				<button type="button" :aria-label="$t('Close')" class="close-button" @click="close">
					<b-icon icon="close-outline" pack="casa"></b-icon>
				</button>
				<!-- Close File Button End -->
			</div>
		</header>

		<!-- Toolbar Start -->
		<div v-if="isMoving" class="img-toolbar is-flex">
			<b-tooltip :label="$t('Previous')" type="is-dark">
				<button type="button" :disabled="disablePrev" :aria-label="$t('Previous')" class="toolbar-item" @click="prev"><ChevronLeft :size="20" /></button>
			</b-tooltip>

			<b-tooltip :label="$t('Zoom in')" type="is-dark">
				<button type="button" :aria-label="$t('Zoom in')" class="toolbar-item" @click="$refs.gallery.zoom(0.1)"><ZoomIn :size="19" /></button>
			</b-tooltip>
			<b-tooltip :label="$t('Rotate')" type="is-dark">
				<button type="button" :aria-label="$t('Rotate')" class="toolbar-item" @click="$refs.gallery.rotate(90)"><RotateCw :size="19" /></button>
			</b-tooltip>
			<b-tooltip :label="$t('Reset')" type="is-dark">
				<button type="button" :aria-label="$t('Reset')" class="toolbar-item" @click="$refs.gallery.reset()"><Scan :size="19" /></button>
			</b-tooltip>
			<b-tooltip :label="$t('Zoom out')" type="is-dark">
				<button type="button" :aria-label="$t('Zoom out')" class="toolbar-item" @click="$refs.gallery.zoom(-0.1)"><ZoomOut :size="19" /></button>
			</b-tooltip>

			<b-tooltip :label="$t('INext')" type="is-dark">
				<button type="button" :disabled="disableNext" :aria-label="$t('Next')" class="toolbar-item" @click="next"><ChevronRight :size="20" /></button>
			</b-tooltip>

		</div>
		<!-- Toolbar End -->

		<!-- Player Start -->
		<div class=" v-container pl-4 pr-4">
			<!-- v-viewer 5 shows the pictures of its slot: it has no images prop and no inited event.
				rebuild: without it a picture still loading, or failed, stays when the next one is asked -->
			<viewer ref="gallery" :options="viewerOptions" class="viewer" rebuild>
				<img v-for="src in currentItemArray" :key="src" alt="image" :src="src">
			</viewer>
		</div>
		<!-- Player Start -->

	</div>
</template>

<script>
import { ChevronLeft, ChevronRight, RotateCw, Scan, ZoomIn, ZoomOut } from 'lucide-vue-next'
import { Viewer } from 'v-viewer'
import { mixin } from '@/mixins/mixin'
import 'viewerjs/dist/viewer.css'

const XIMAGES = ['png', 'jpg', 'jpeg', 'bmp', 'gif', 'webp', 'svg', 'tiff']
export default {
	mixins: [mixin],
	props: {
		item: {
			type: Object,
			default: () => {
				return {
					path: '',
					name: '',
				}
			},
		},

		list: [],
	},
	components: {
		ChevronLeft,
		ChevronRight,
		RotateCw,
		Scan,
		Viewer,
		ZoomIn,
		ZoomOut,
	},
	data() {
		return {
			isMoving: false,
			timeout: null,
			itemList: [],
			currentItem: this.item,
			currentItemIndex: 0,
			currentItemArray: [],
			viewerOptions: {
				button: false, // Hide FullScreen Button
				toolbar: false, // Hide Toolbar
				title: false, // Hide Title
				navbar: false, // Hide Navbar
				backdrop: false, // Hide Background
				transition: false, // Without css3 animation
				inline: true,
				initialViewIndex: 0,
			},
		}
	},
	computed: {
		disableNext() {
			return this.currentItemIndex == this.itemList.length - 1
		},
		disablePrev() {
			return this.currentItemIndex == 0
		},
	},
	created() {
		this.filterImages()
		this.getCurrentImageIndex()
		this.setSourceImageURLs()
	},
	mounted() {
		this.onMouseMove()
		window.addEventListener('keyup', this.onImageKey)
	},

	beforeUnmount() {
		clearTimeout(this.timeout)
		window.removeEventListener('keyup', this.onImageKey)
	},
	methods: {
		onImageKey(event) {
			if (event.code === 'ArrowRight')
				this.next()
			if (event.code === 'ArrowLeft')
				this.prev()
		},
		close() {
			this.$emit('close')
		},
		download() {
			this.$refs.dropDown?.toggle()
			this.downloadFile(this.currentItem)
		},
		next() {
			if (this.currentItemIndex < this.itemList.length - 1) {
				this.currentItemIndex++
				this.setSourceImageURLs()
			}
		},
		prev() {
			if (this.currentItemIndex > 0) {
				this.currentItemIndex--
				this.setSourceImageURLs()
			}
		},
		filterImages() {
			this.itemList = this.list.filter((item) => {
				const ext = this.getFileExt(item)
				return (!item.is_dir && XIMAGES.includes(ext.toLowerCase()))
			})
		},
		getCurrentImageIndex() {
			this.itemList.forEach((item, index) => {
				if (item == this.currentItem) {
					this.currentItemIndex = index
				}
			})
		},
		setSourceImageURLs() {
			this.currentItem = this.itemList[this.currentItemIndex]
			this.currentItemArray = [this.getFileUrl(this.currentItem)]
		},
		// Hide Toolbar after 5 seconds
		onMouseMove() {
			this.isMoving = true
			if (this.timeout !== null) {
				clearTimeout(this.timeout)
			}
			this.timeout = setTimeout(() => {
				this.isMoving = false
				this.timeout = null
			}, 5000)
		},
	},
}
</script>

<style lang="scss" scoped>
.v-container :deep(.viewer-canvas) {
	background-color: var(--casa-surface-sunken);
}
</style>
