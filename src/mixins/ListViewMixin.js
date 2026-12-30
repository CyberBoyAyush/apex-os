import pull from 'lodash/pull'
import events from '@/events/events'
import VueBreakpointMixin from '@/mixins/breakpoint'

export default {
	mixins: [VueBreakpointMixin],
	emits: ['change', 'gotoFolder', 'showDetailModal', 'reload', 'reorder'],
	props: {
		listData: Array,
		isLoading: Boolean,
	},
	data() {
		return {
			selectBox: null,
			selectList: [],
			isShift: false, // If Press SHIFT
			isCtrl: false, // If Press CTRL
			isShowSeBox: false,
		}
	},
	watch: {
		// Indices change on sort, navigation and remounting in another view.
		listData: {
			immediate: true,
			handler(items) {
				if (this.drag)
					this.onDragSelectionStop()
				this.selectList = (items || []).flatMap((item, index) => item.isSelected ? [index] : [])
			},
		},
	},
	mounted() {
		this.parentBox = this.$el
		this.selectBox = this.parentBox.querySelector(`#${this.SELECT_BOX}`)
		window.addEventListener('resize', this.onResize)
		this.$EventBus.$on(events.AFTER_FILES_ENTER, this.onResize)

		// a desktop window resized, maximised or snapped changes the view's width and not the page's
		if (this.isGird && typeof ResizeObserver !== 'undefined') {
			this.observer = new ResizeObserver(() => this.onResize())
			this.observer.observe(this.parentBox)
		}

		window.addEventListener('keydown', this.onKeydown)
		window.addEventListener('keyup', this.onKeyup)
		window.addEventListener('blur', this.blur)
		this.$nextTick(() => {
			this.onResize()
		})
	},
	methods: {
		/*************************************************
		 * PART 1  Alignment Method
		 **************************************************/
		/**
		 * @description: Changes the arrangement of the list when the view size changes.
		 * @return {*}
		 */
		onResize() {
			if (this.isGird) {
				const cw = this.parentBox.querySelector(`#${this.CARD_CONTAINER}`).clientWidth
				this.cols = Math.max(1, Math.floor(cw / this.CARD_WIDTH))
				this.colStyle.width = `${(100 / this.cols).toString()}%`
			}
		},

		/*************************************************
		 * PART 2  Select and drag selection
		 **************************************************/

		/**
		 * @description: Handle Checkbox value change
		 * @param {boolean} value
		 * @param {Int} index
		 * @return {*}
		 */
		handleCheckboxInput(value, index) {
			if (value) {
				this.selectList.push(index)
			} else {
				pull(this.selectList, index)
			}
			this.updateDatas()
		},

		/**
		 * @description: Handling keyboard press events
		 * @param {Event} event
		 * @return {*}
		 */
		onKeydown(event) {
			switch (event.keyCode) {
				case 16:
					this.isShift = true
					break
				case 17: // window Keyboard
					this.isCtrl = true
					break
				case 91: // mac command
					this.isCtrl = true
					break
			}
		},
		blur() {
			if (this.drag)
				this.onDragSelectionStop()
			// make sure release shift and ctrl
			this.isShift = false
			this.isCtrl = false
		},

		/**
		 * @description: Handling keyboard release events
		 * @return {*}
		 */
		onKeyup() {
			this.isShift = false
			this.isCtrl = false
		},

		/**
		 * @description: Handling drag and drop selection
		 * @param {Event} event
		 * @return {*}
		 */
		onDragSelectionStart(event) {
			if (event.button !== 0 || !this.listData.length || event.target.closest('button, [role="button"], .dropdown, .checkbox-container'))
				return
			if (!event.ctrlKey && !event.metaKey && !event.shiftKey && this.selectList.length) {
				this.selectList = []
				this.process()
			}
			// Measure once, in content coordinates. Scrolling changes only the parent's origin.
			const parent = this.selectBox.parentElement
			const origin = parent.getBoundingClientRect()
			this.drag = {
				x: event.clientX - origin.left,
				y: event.clientY - origin.top,
				initial: [...this.selectList],
				targets: Array.from(parent.querySelectorAll(this.SELECT_ITEM), (el) => {
					const rect = el.getBoundingClientRect()
					return {
						index: Number(el.dataset.rel),
						left: rect.left - origin.left,
						right: rect.right - origin.left,
						top: rect.top - origin.top,
						bottom: rect.bottom - origin.top,
					}
				}),
			}
			document.body.addEventListener('mousemove', this.onDragSelection)
			document.body.addEventListener('mouseup', this.onDragSelectionStop)
			this.parentBox.addEventListener('scroll', this.onDragSelection)
		},

		/**
		 * @description: Handling events on mouse movement
		 * @param {Event} event
		 * @return {*}
		 */
		onDragSelection(event) {
			const drag = this.drag
			if (event.type === 'mousemove')
				drag.pointer = event
			if (!drag.pointer)
				return
			const origin = this.selectBox.parentElement.getBoundingClientRect()
			const x = drag.pointer.clientX - origin.left
			const y = drag.pointer.clientY - origin.top
			const left = Math.min(x, drag.x)
			const top = Math.min(y, drag.y)
			const right = Math.max(x, drag.x)
			const bottom = Math.max(y, drag.y)
			this.isShowSeBox = true
			Object.assign(this.selectBox.style, {
				left: `${left}px`,
				top: `${top}px`,
				width: `${right - left}px`,
				height: `${bottom - top}px`,
			})
			const selected = new Set(drag.initial)
			for (const item of drag.targets) {
				if (left < item.right && right > item.left && top < item.bottom && bottom > item.top)
					selected.add(item.index)
			}
			if (selected.size !== this.selectList.length || this.selectList.some(index => !selected.has(index))) {
				this.selectList = [...selected]
				this.process()
			}
		},

		/**
		 * @description: Handles events at the end of mouse movement
		 * @return {*}
		 */
		onDragSelectionStop() {
			this.drag = null
			this.isShowSeBox = false
			this.selectBox.style.width = `${0}px`
			this.selectBox.style.height = `${0}px`
			document.body.removeEventListener('mousemove', this.onDragSelection)
			document.body.removeEventListener('mouseup', this.onDragSelectionStop)
			this.parentBox.removeEventListener('scroll', this.onDragSelection)
		},

		/**
		 * @description: Handle the mouse click event of the card
		 * @param {Event} event
		 * @param {Obejct} item
		 * @param {Int} index
		 * @return {*}
		 */
		onCardClick(event, item, index) {
			if (this.isShift) {
				this.handleShiftClick(index)
			} else if (this.isCtrl) {
				this.handleCtrlClick(index)
			} else {
				this.handleNormalClick(event, item)
			}
		},

		handleShiftClick(index) {
			if (!this.selectList.includes(index)) {
				this.selectList.push(index)
			}
			if (this.selectList.length > 1) {
				const min = Math.min(this.selectList[0], this.selectList[this.selectList.length - 1])
				const max = Math.max(this.selectList[0], this.selectList[this.selectList.length - 1])
				this.selectList = []
				for (let i = min; i <= max; i++) {
					this.selectList.push(i)
				}
			}
			this.process()
		},

		handleCtrlClick(index) {
			if (!this.selectList.includes(index)) {
				this.selectList.push(index)
			} else {
				this.selectList.splice(this.selectList.indexOf(index), 1)
			}
			this.process()
		},

		handleNormalClick(event, item) {
			const bounced = event.target.classList.contains('mdi-dots') || event.target.classList.contains('check') || event.target.classList.contains('background')
				|| !!event.target.closest('.checkbox-container') // the label clicks its input again, which bubbles to the row
			if (!bounced) {
				if (item.is_dir) {
					this.$emit('gotoFolder', item.path)
				} else {
					this.$emit('showDetailModal', item)
				}
			}
		},

		/**
		 * @description: Reset all selected states
		 * @return {*}
		 */
		process() {
			const selected = new Set(this.selectList)
			this.listData.forEach((item, index) => {
				item.isSelected = selected.has(index)
			})
			this.updateDatas()
		},

		/**
		 * @description: Update the view and notify the parent component
		 * @return {*}
		 */
		updateDatas() {
			// this.$forceUpdate()
			this.$emit('change', this.listData)
		},
		/**
		 * @description: Check file or folder state
		 * @param {object}  item
		 * @return {void}
		 */
		getCardState(item) {
			if (this.$store.state.operateObject != null && this.$store.state.operateObject.type == 'move') {
				return this.$store.state.operateObject.item.some((obj) => {
					return obj.from == item.path
				})
			} else {
				return false
			}
		},
	},

	beforeUnmount() {
		this.observer?.disconnect()
		this.$EventBus.$off?.(events.AFTER_FILES_ENTER, this.onResize)
		if (this.drag)
			this.onDragSelectionStop()
		window.removeEventListener('keydown', this.onKeydown)
		window.removeEventListener('keyup', this.onKeyup)
		window.removeEventListener('resize', this.onResize)
		window.removeEventListener('blur', this.blur)
	},
}
