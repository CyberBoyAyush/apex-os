import has from 'lodash/has'
import { fileBadge } from '@/components/filebrowser/filesLot'

export default {
	props: {
		item: {},
	},
	data() {
		return {
			isLoaded: false,
			imageData: '',
			isWide: true,
		}
	},
	computed: {
		showThumb() {
			return this.isLoaded && this.hasThumb(this.item)
		},
		isShared() {
			const extensions = this.item.extensions
			if (extensions === null) {
				return false
			} else {
				if (has(extensions, 'share')) {
					return extensions.share.shared === 'true'
				} else {
					return false
				}
			}
		},
		isSvg() {
			return this.getFileExt(this.item) === 'svg'
		},
		// the file's type on its icon (CasaOS#184); not over a thumbnail, which says it already
		badge() {
			return this.showThumb ? '' : fileBadge(this.item)
		},
	},
	mounted() {
		if (!this.hasThumb(this.item))
			return
		this.io = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting)
				return
			this.io.disconnect()
			this.loadImage()
		}, { rootMargin: '120px' })
		this.io.observe(this.$el)
	},
	beforeUnmount() {
		this.io?.disconnect()
		if (this.thumbnail)
			this.thumbnail.onload = null
	},
	methods: {
		loadImage() {
			if (this.isSvg) {
				this.imageData = this.getFileUrl(this.item)
				this.isLoaded = true
				return
			}
			const imgUrl = this.getThumbUrl(this.item)
			const img = new Image()
			this.thumbnail = img
			img.crossOrigin = 'anonymous'
			img.decoding = 'async'
			img.onload = () => {
				// Some backends return the original photograph for a thumbnail request.
				const scale = Math.min(1, 512 / Math.max(img.width, img.height))
				const canvas = document.createElement('canvas')
				canvas.width = Math.max(1, Math.round(img.width * scale))
				canvas.height = Math.max(1, Math.round(img.height * scale))
				const ctx = canvas.getContext('2d')
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
				this.isWide = img.width > img.height
				this.imageData = canvas.toDataURL('image/webp', 0.9)
				this.isLoaded = true
				this.thumbnail = null
			}
			img.src = imgUrl
		},
	},
}
