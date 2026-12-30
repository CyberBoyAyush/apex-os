<template>
	<span class="folder-art" aria-hidden="true">
		<span class="folder-paper"></span>
		<span class="folder-front"><component :is="symbol" v-if="symbol" :stroke-width="1.8" /></span>
	</span>
</template>

<script setup>
import { Archive, Blocks, Camera, Clapperboard, Download, FileText, HardDrive, Music, SquareCode, Usb, Users } from 'lucide-vue-next'
import { computed } from 'vue'

const props = defineProps({ item: { type: Object, required: true } })
const icons = new Map([
	['documents', FileText],
	['downloads', Download],
	['appdata', Blocks],
	['media', Clapperboard],
	['videos', Clapperboard],
	['music', Music],
	['gallery', Camera],
	['photos', Camera],
	['pictures', Camera],
	['projects', SquareCode],
	['shared', Users],
	['archives', Archive],
	['backups', Archive],
	['application', Blocks],
	['usb', Usb],
	['sata', HardDrive],
	['nvme', HardDrive],
])
const symbol = computed(() => icons.get(props.item.type) || icons.get(props.item.name.toLowerCase()))
</script>

<style scoped lang="scss">
.folder-art {
	position: relative;
	display: block;
	width: 100%;
	aspect-ratio: 1.27;
	filter: drop-shadow(0 5px 5px #14080030);
	&::before, &::after, .folder-paper, .folder-front {
		content: "";
		position: absolute;
		border-radius: 9% / 13%;
	}
	&::before {
		inset: 0 0 6%;
		background: linear-gradient(140deg, #ffa451, #c3430b 70%);
		clip-path: polygon(0 0, 36% 0, 48% 15%, 100% 15%, 100% 100%, 0 100%);
	}
	&::after { inset: 15% 0 3%; background: linear-gradient(#ee7425, #aa3808); }
	.folder-paper {
		inset: 22% 6% 12%;
		z-index: 1;
		background: #ffebcd;
		transform: rotate(-4deg);
		box-shadow: 0 2px white;
		transition: transform 220ms;
	}
	.folder-front {
		inset: 28% 0 0;
		z-index: 2;
		display: grid;
		place-items: center;
		background: linear-gradient(165deg, #ffcb84, #ff963d 50%, #f36619);
		box-shadow: inset 0 1px #fff6, inset 0 -2px #d54e103d;
		transform-origin: bottom;
		transition: transform 220ms;
		svg { width: 35%; height: auto; color: #833608ad; }
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.node-card:hover & {
			.folder-paper { transform: translateY(-11%) rotate(-6deg); }
			.folder-front { transform: perspective(140px) rotateX(-22deg); }
		}
	}
}
</style>
