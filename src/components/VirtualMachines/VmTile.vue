<template>
	<!-- A VM in the app grid. A button of its own, so Enter and Space open it;
		no menu: a VM is not an app, and has none of an app's actions. -->
	<!-- compact (beta dashboard): the row of AppCard's .is-compact, whose rules are not scoped and so reach this button -->
	<button :aria-label="label" :class="{ 'is-compact': compact }" :title="label" class="common-card app-card vm-tile is-flex is-align-items-center is-justify-content-center"
		type="button" @click="open">
		<div class="blur-background"></div>
		<div class="cards-content">
			<div class="has-text-centered is-flex is-justify-content-center is-flex-direction-column pt-5 pb-3px img-c">
				<div class="is-flex is-justify-content-center">
					<!-- the mark of the system it runs, in that system's colour; a screen,
						drawn in the theme's own colours, when it runs no system the list knows -->
					<span aria-hidden="true" class="vm-tile-screen">
						<img v-if="osImage" :src="$asset(osImage)" alt="" class="vm-image">
						<i v-else :class="`mdi mdi-${os.icon}`" :style="os.color ? { color: osColor } : {}" class="vm-tile-os"></i>
						<span class="vm-tile-chip">VM</span>
					</span>
				</div>
				<div class="app-text">
					<p class="mt-3 one-line vm-tile-name">{{ name }}</p>
					<p class="one-line app-state">{{ stateText }}</p>
				</div>
			</div>
		</div>
	</button>
</template>

<script>
import { getVirtualMachine, openVirtualMachines, openVmConsole } from './entry'
import { allowedActions, osInfo, stateLabel } from './vms'

// what a name may take of the card and of what is read out
const NAME_MAX = 64
// how long a click waits for the VM's state before going by the one it has
const READ_MS = 5000

export default {
	name: 'VmTile',
	props: {
		vm: { type: Object, required: true },
		// beta dashboard: a row (mark, name, state) instead of a square
		compact: { type: Boolean, default: false },
	},
	computed: {
		name() {
			const chars = [...String(this.vm.title || this.vm.name || '')]
			return chars.length > NAME_MAX ? `${chars.slice(0, NAME_MAX - 1).join('')}…` : chars.join('')
		},
		// the system's entry of OS_LIST, or null for none or one the list does not have
		os() {
			const info = osInfo(this.vm.os)
			return info.value ? info : null
		},
		osImage() {
			if (!this.os)
				return '/img/app/fluent/phone-laptop.svg'
			if (this.os.value === 'debian')
				return '/img/app/debian.svg'
			if (this.os.value === 'windows')
				return '/img/app/windows-11.png'
			return null
		},
		// the brand colour taken 30 % toward the theme's text: darker on light, lighter on dark,
		// so every mark keeps 3:1 on the square (Debian, CentOS, Alpine fell to 1.9 on dark)
		osColor() {
			return `color-mix(in srgb, ${this.os.color} 70%, var(--casa-text))`
		},
		hasConsole() {
			return !this.$demo && allowedActions(this.vm.state).console
		},
		stateText() {
			return this.$t(stateLabel(this.vm.state))
		},
		label() {
			return this.hasConsole
				? this.$t('Console of {name}', { name: this.name })
				: this.$t('{name}, {state}: open in Virtual Machines', { name: this.name, state: this.stateText })
		},
	},
	created() {
		// a click being handled: a second one opens nothing more
		this.opening = false
	},
	methods: {
		// The console where there is one; the page on this VM otherwise. Never a
		// start: a click on a tile does not power a machine on. The state shown may
		// be a poll old, so it is read again first; if that read fails, the tile
		// goes by what it has.
		async open() {
			if (this.opening) {
				return
			}
			this.opening = true
			let vm = this.vm
			try {
				const now = await getVirtualMachine(this.vm.id, READ_MS)
				if (now?.id === this.vm.id) {
					vm = now
				}
			} catch {
				// the state the tile has
			}
			try {
				// the console is the owner's: anyone else gets the page, with the list
				if (!this.$demo && this.$store.getters.canWrite && allowedActions(vm.state).console) {
					openVmConsole(this.$buefy, vm)
				} else {
					openVirtualMachines(this.$buefy, this.$store.state, vm.id)
				}
			} finally {
				this.opening = false
			}
		},
	},
}
</script>

<style lang="scss" scoped>
// a button that looks like the other cards
.vm-tile {
	width: 100%;
	padding: 0;
	border: 0;
	font: inherit;
	color: var(--casa-on-glass);
	background: none;
	cursor: pointer;

	&:focus-visible {
		outline: 2px solid var(--casa-on-glass);
		outline-offset: 2px;
	}
}

.vm-tile-name {
	color: var(--casa-on-glass);
}

.vm-image {
	width: 88%;
	height: 88%;
	object-fit: contain;
	filter: drop-shadow(0 2px 4px #0003);
}

.vm-tile-screen {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 4rem;
	height: 4rem;
	border-radius: 0.875rem;
	color: var(--casa-text);
	background: transparent;
	transition: all 0.3s;
}

// as large as the screen it stands for; a system with no colour of its own
// (Linux) takes --casa-text, as the screen does
.vm-tile-os {
	font-size: 2.25rem;
	line-height: 1;
}

.img-c:hover .vm-tile-screen {
	transform: scale3d(1.1, 1.1, 1.1);
}

// beta dashboard: the mark the size of an app's icon there (2.75rem)
.vm-tile.is-compact {
	.vm-tile-screen {
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 0.625rem;

	}

	.vm-tile-os {
		font-size: 1.5rem;
	}

}

.vm-tile-chip {
	position: absolute;
	right: -0.5rem;
	bottom: -0.375rem;
	padding: 0 0.3rem;
	border-radius: 0.375rem;
	color: #eee;
	background: #242429;
	font-size: 0.625rem;
	font-weight: 700;
	line-height: 1rem;
}

.vm-tile:not(.is-compact) .app-state {
	font: 500 0.75rem/1.4 var(--casa-font);
	color: var(--casa-on-glass-dim);
}
</style>
