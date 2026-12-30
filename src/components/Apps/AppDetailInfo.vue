<template>
	<div class="modal-card app-detial" role="dialog" aria-modal="true" aria-labelledby="store-detail-title">
		<!-- Header Start -->
		<header class="modal-card-head">
			<span class="is-flex-grow-1">{{ $t('App Store') }}</span>
			<button ref="dismiss" class="detail-dismiss" :aria-label="$t('Close')" type="button" @click="close">
				<b-icon icon="close" />
			</button>
		</header>
		<!-- Header End -->
		<section id="ss-content" class="modal-card-body">
			<!-- App Info Header Start -->
			<section class="app-header is-flex settings-card has-chip">
				<div class="header-icon mr-5">
					<b-image :key="appDetailData.icon"
						:src="appDetailData.icon"
						:src-fallback="$asset('/img/app/default.svg')"
						class="is-128x128 icon-shadow"
						webp-fallback=".jpg" />
				</div>
				<div class="is-flex-grow-1 is-flex is-align-items-center">
					<div>
						<h4 id="store-detail-title" class="title store-title is-4">
							{{ i18n(appDetailData.title) }}
						</h4>
						<p class="subtitle is-size-14px two-line mb-3">
							{{ i18n(appDetailData.tagline) }}
						</p>
						<div class="install-actions">
							<b-button v-if="installedList.includes(appDetailData.id)"
								:loading="appDetailData.id === currentInstallId"
								rounded
								size="is-normal"
								type="is-primary"
								@click="openThirdContainerByAppInfo(appDetailData)">
								{{ $t('launch-and-open') }}
							</b-button>
							<template v-else-if="$store.getters.canWrite">
								<b-button :disabled="unusable || appDetailData.id === currentInstallId"
									:loading="appDetailData.id === currentInstallId"
									rounded
									type="is-primary"
									@click="
										$emit('install', appDetailData.id, appDetailData);
										$messageBus('appstore_install', i18n(appDetailData.title))
									">
									{{ $t('Install') }}
								</b-button>
								<b-button :disabled="unusable || appDetailData.id === currentInstallId"
									rounded
									outlined
									type="is-primary"
									@click="openConfigPanle">
									{{ $t('Custom Install') }}
								</b-button>
							</template>
						</div>

						<p v-if="unusable">
							<span class="_chip is-bad _incompatible">{{ $t('Not compatible with {arch} devices.', { arch: archTitle }) }}</span>
						</p>
					</div>
				</div>
			</section>
			<!-- App Info Header End -->
			<!-- App Info Table Start -->
			<div class="_facts">
				<section class="settings-card has-anatomy">
					<div class="_head">
						<span class="_tile is-plain" aria-hidden="true"><b-icon :icon="getCateIcon(appDetailData.category)" /></span>
						<div class="_text">
							<p class="_hint">{{ $t('CATEGORY') }}</p>
							<p class="_name">{{ appDetailData.category }}</p>
						</div>
					</div>
				</section>
				<section class="settings-card has-anatomy">
					<div class="_head">
						<span class="_tile is-plain" aria-hidden="true"><b-icon icon="account-circle-outline" /></span>
						<div class="_text">
							<p class="_hint">{{ $t('DEVELOPER') }}</p>
							<p class="_name">{{ appDetailData.developer }}</p>
						</div>
					</div>
				</section>
				<section class="settings-card has-anatomy">
					<div class="_head">
						<span class="_tile is-plain" aria-hidden="true"><b-icon icon="memory" /></span>
						<div class="_text">
							<p class="_hint">{{ $t('MEMORY REQUIRED') }}</p>
							<p class="_name">{{ appDetailData.min_memory }} MB</p>
						</div>
					</div>
				</section>
			</div>
			<!-- App Info Table End -->

			<!-- App Info Slider Start -->
			<section v-if="showDetailSwiper" class="settings-card has-anatomy">
				<div class="_head pb-0">
					<p class="_text _name">{{ $t('Screenshots') }}</p>
				</div>
				<div class="_body pt-2">
					<div class="is-relative">
						<Swiper v-bind="swiperOptions"
							@observer-update="updateSwiper"
							@swiper="handleSwiperReadied">
							<SwiperSlide v-for="item in appDetailData.screenshot_link" :key="`sc${item}`">
								<div class="gap">
									<b-image :src="item"
										:src-fallback="$asset('/img/app/swiper_placeholder.png')"
										class="border-8 is-clickable"
										placeholder
										ratio="16by9"
										@click="zoomScreenshot(item)" />
								</div>
							</SwiperSlide>
						</Swiper>
						<div class="swiper-button-prev"></div>
						<div class="swiper-button-next"></div>
					</div>
				</div>
			</section>
			<!-- App Info Slider End -->

			<!-- App Info  Start -->
			<section class="app-desc settings-card is-size-14px">
				<div v-dompurify-html:markdown="descriptionHtml" class="app-desc-body content"></div>
			</section>
			<!-- App Info  End -->
		</section>
	</div>
</template>

<script>
import { marked } from 'marked'
import { Autoplay, Navigation } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { h } from 'vue'
import YAML from 'yaml'
import app from '@/App.vue'
import business_OpenThirdApp from '@/mixins/app/Business_OpenThirdApp'
import business_ShowNewAppTag from '@/mixins/app/Business_ShowNewAppTag'
import commonI18n from '@/mixins/base/common-i18n'

export default {
	name: 'AppDetailInfo',
	components: { Swiper, SwiperSlide },
	mixins: [business_ShowNewAppTag, business_OpenThirdApp, commonI18n],
	props: {
		appDetailData: {
			type: Object,
			default: () => {},
		},
		installedList: {
			type: Array,
			default: () => {},
		},
		currentInstallId: {
			type: String,
			default: '',
		},
		arch: {
			type: String,
			default: '',
		},
		showDetailSwiper: {
			type: Boolean,
			default: false,
		},
		cateMenu: {
			type: Array,
			default: () => [],
		},
		close: {
			type: Function,
			default: () => {},
		},
	},
	data() {
		return {
			// Image List Swiper
			swiperOptions: {
				modules: [Navigation, Autoplay],
				loop: false,
				autoplay: true,
				observer: true,
				spaceBetween: 24,
				navigation: {
					nextEl: '.swiper-button-next',
					prevEl: '.swiper-button-prev',
					disabledClass: 'swiper-button-disabled',
				},
				breakpoints: {
					640: {
						slidesPerView: 1,
					},
					768: {
						slidesPerView: 2,
					},
					1366: {
						slidesPerView: 3,
					},
				},
			},
		}
	},
	computed: {
		app() {
			return app
		},
		archTitle() {
			// 如果是 arm 默认显示 armv7
			if (this.arch === 'arm') {
				return 'armv7'
			}
			return this.arch
		},
		unusable() {
			return !this.appDetailData.architectures?.includes(this.arch)
		},
		// breaks: single newlines become <br>, as the markdown editor this replaced rendered them.
		descriptionHtml() {
			return marked.parse(this.i18n(this.appDetailData.description) || '', { breaks: true })
		},
	},
	mounted() {
		this.$refs.dismiss.focus({ preventScroll: true })
	},
	methods: {
		updateSwiper() {
			this.swiper.slideTo(0, 0, false)
		},
		// Kept off data(): a Swiper instance behind a reactive proxy is not one
		// Swiper recognises as its own.
		handleSwiperReadied(swiper) {
			this.swiper = swiper
		},
		getCateIcon(name) {
			const tempO = this.cateMenu.find(item => item.name === name) || { font: 'apps' }
			return tempO.font
		},
		zoomScreenshot(img) {
			this.$buefy.modal.open({
				content: [h('div', { class: 'modal-content' }, [h('img', { src: img })])],
				customClass: '_zoom-screenshot',
				fullScreen: true,
				hasModalCard: true,
				destroyOnHide: true,
				animation: 'zoom-in',
				canCancel: ['outside', 'x'],
			})
		},
		openConfigPanle() {
			this.$emit('switchAppConfigContent', YAML.stringify(this.appDetailData.compose))
		},
	},
}
</script>

<style lang="scss">
//The underscore "_" here represents that it is only used in this context and needs to be placed in the modularized CSS later.
.modal._zoom-screenshot {
    .animation-content {
        display: flex;
        align-items: center;
    }

    .modal-content {
        width: auto;
        overflow: unset;

        img {
            max-width: 90vw;
            max-height: 90vh;
            border: 3px solid #ccc;
            border-radius: 1rem;
            box-shadow: 0 0 40px 0 rgba(255, 255, 255, 0.2);
        }
    }

    .modal-close {
        position: absolute;

        &::before,
        &::after {
            background: #fff;
        }
    }
}

.app-detial .modal-card-body .app-desc-body {
    font-size: 0.875rem;
    line-height: 1.25rem;
}

.app-detial {
    // beside the icon the name, the tagline and the button wrap rather than run out of the card
    .app-header > .is-flex-grow-1,
    .app-header > .is-flex-grow-1 > div {
        min-width: 0;
    }

    // category, developer, memory: three tiles side by side, one under the other on a phone
    ._facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
        gap: 0.75rem;
        margin-bottom: 0.75rem;

        .settings-card.settings-card {
            margin-bottom: 0;
        }
    }

    // a whole sentence: it wraps on a phone, where a chip otherwise never does
    .app-header ._chip._incompatible {
        height: auto;
        min-height: 1.375rem;
        padding-top: 0.125rem;
        padding-bottom: 0.125rem;
        white-space: normal;
    }
}

.app-detial .install-actions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;

    .button {
        min-height: 2.25rem;
        height: auto;
        white-space: normal;
        padding: 0.4rem 0.8rem;
        font-size: 0.8125rem;
    }
}
</style>
