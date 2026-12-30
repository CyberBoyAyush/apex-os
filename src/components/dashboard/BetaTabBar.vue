<template>
	<nav :aria-label="$t('Main navigation')" class="beta-tabbar">
		<button v-for="tab in tabs" :key="tab.key" :aria-current="current === tab.key ? 'page' : undefined"
			:class="{ 'is-current': current === tab.key }" type="button" @click="go(tab)">
			<component :is="tab.icon" :size="21" :stroke-width="1.8" aria-hidden="true" />
			<span>{{ tab.label }}</span>
		</button>
	</nav>
</template>

<script>
import { Folder, House, LayoutGrid, Settings } from 'lucide-vue-next'

// The phone's navigation of the beta dashboard (the bottom bar of the proposal). Shown below the
// desktop breakpoint only: a desktop has the top bar and the side panels in reach.
export default {
	name: 'BetaTabBar',
	inject: ['homeShowFiles'],
	data() {
		return { current: 'home' }
	},
	computed: {
		tabs() {
			return [
				{ key: 'home', label: this.$t('Home'), icon: House, go: () => this.scrollTo('.dashboard-beta') },
				{ key: 'apps', label: this.$t('My apps'), icon: LayoutGrid, go: () => this.scrollTo('.beta-main') },
				{ key: 'files', label: this.$t('Files'), icon: Folder, go: () => this.homeShowFiles() },
				{ key: 'settings', label: this.$t('Settings'), icon: Settings, go: this.openSettings },
			// the files are the owner's: Home has no file panel for any other account
			].filter(tab => tab.key !== 'files' || this.$store.getters.canReadModule('files'))
		},
	},
	methods: {
		go(tab) {
			// Files and Settings open over the page: the tab it was on stays the current one
			if (tab.key === 'home' || tab.key === 'apps') {
				this.current = tab.key
			}
			tab.go()
		},

		// the event TopBar listens for to open its settings menu
		openSettings() {
			this.$EventBus.$emit('casaUI:openSettings')
		},

		scrollTo(selector) {
			document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		},
	},
}
</script>

<style lang="scss" scoped>
.beta-tabbar {
	position: fixed;
	right: 0;
	bottom: 0;
	left: 0;
	// under the modals and the open menus
	z-index: 20;
	display: grid;
	grid-auto-columns: minmax(0, 1fr);
	grid-auto-flow: column;
	padding: 0.375rem 0.5rem calc(0.625rem + env(safe-area-inset-bottom));
	border-top: 1px solid rgba(255, 255, 255, 0.08);
	background: rgb(15 15 17 / 93%);
	backdrop-filter: blur(18px);

	@include desktop {
		display: none;
	}

	button {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		min-height: 3rem;
		border: 0;
		background: none;
		color: #d8d3cf;
		font: inherit;
		font-size: 0.6875rem;
		font-weight: 500;
		cursor: pointer;

		&.is-current {
			color: var(--ember);
			font-weight: 600;
		}

		&:focus-visible {
			outline: 2px solid #fff;
			outline-offset: -2px;
		}
	}
}
</style>
