import { ref } from 'vue'

const KEY = 'apex.font'
export const fonts = [
	{ id: 'inter', name: 'Inter' },
	{ id: 'mono', name: 'JetBrains Mono' },
	{ id: 'plex', name: 'IBM Plex Sans' },
	{ id: 'manrope', name: 'Manrope' },
]
export const currentFont = ref(fonts[0].id)

function applyFont(id) {
	currentFont.value = fonts.find(font => font.id === id)?.id ?? fonts[0].id
	document.documentElement.dataset.font = currentFont.value
}

export function initFont() {
	try {
		applyFont(localStorage.getItem(KEY))
	} catch {
		applyFont(null)
	}
	window.addEventListener('storage', (event) => {
		if (event.key === KEY || event.key === null)
			applyFont(event.newValue)
	})
}

export function setFont(id) {
	applyFont(id)
	try {
		localStorage.setItem(KEY, currentFont.value)
	} catch {
		// A browser that blocks storage can still change this tab's font.
	}
}
