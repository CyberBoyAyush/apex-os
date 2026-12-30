// Local Vite preview only. Use the same saved order and API shapes as a small home server.
const photos = new Map([
	['Canyon.jpg', ['canyon.jpg', 1594926]],
	['Copper.jpg', ['copper.jpg', 728834]],
	['Orbit.jpg', ['orbit.jpg', 1520788]],
	['Silk.jpg', ['silk.jpg', 1305470]],
])
const folders = ['Backups', 'Documents', 'Downloads', 'Media', 'Projects']
const notes = 'Apex OS\n\nLocal files preview.\n'
const sampleFiles = [
	...folders.map(name => ({ name, is_dir: true, size: 0 })),
	...[...photos].map(([name, [, size]]) => ({ name, is_dir: false, size })),
	{ name: 'Notes.txt', is_dir: false, size: notes.length },
	{ name: '.keep', is_dir: false, size: 0 },
].map((entry, index) => ({ ...entry, path: `/DATA/${entry.name}`, date: `2026-12-${12 + index}T10:00:00Z`, write: true }))
const projects = Array.from({ length: 60 }, (_, i) => {
	const name = i % 5 === 0 ? `Project_${i + 1}_with_a_long_name_that_wraps_across_lines` : `file-${i + 1}.txt`
	return { name, path: `/DATA/Projects/${name}`, is_dir: i % 5 === 0, size: notes.length, date: sampleFiles[i % sampleFiles.length].date, write: true }
})

export function previewFiles({ path, query }) {
	const folder = query.path
	if (!folder)
		return
	const listing = content => ({ status: 200, body: { success: 200, data: { content, truncated: false } } })
	if (path === '/v1/folder/size') {
		const sum = [...sampleFiles, ...projects].reduce((total, item) => total + (!item.is_dir && item.path.startsWith(`${folder}/`) ? item.size : 0), 0)
		return { status: 200, body: { success: 200, data: sum } }
	}
	if (path === '/v1/folder') {
		if (folder === '/')
			return listing([{ name: 'DATA', path: '/DATA', is_dir: true, date: sampleFiles[0].date }])
		if (folder === '/DATA')
			return listing(sampleFiles)
		if (folder === '/DATA/Projects')
			return listing(projects)
		if (folder.startsWith('/DATA/'))
			return listing([])
	}
	if (path === '/v1/file/search') {
		const files = [...sampleFiles, ...projects]
		return listing(files.filter(item => item.path.startsWith(folder === '/' ? '/' : `${folder}/`) && item.name.toLowerCase().includes(query.q.toLowerCase())))
	}
	if (['/v1/image', '/v1/file', '/v3/file'].includes(path)) {
		const name = folder.split('/').pop()
		if (photos.has(name))
			return { status: 200, picture: photos.get(name)[0], type: 'image/jpeg' }
		if (name === 'Notes.txt' || name === '.keep' || /^file-\d+\.txt$/.test(name))
			return { status: 200, body: name === '.keep' ? '' : notes, type: 'text/plain' }
	}
}

export function seedPreview(grid) {
	grid.custom.set('app_order', { data: ['App Store', 'Files', 'Statistics', 'logs', 'Virtual Machines'] })
	grid.custom.set('wallpaper', { path: '/img/wallpaper/silk.jpg', from: 'BuiltIn' })
	grid.widgets = []
	grid.monitors = []
	grid.weather.enabled = false
	grid.share.apps.clear()
	grid.guard.waves = []
}

function previewVm(vm) {
	if (vm.os === 'debian')
		return { ...vm, title: 'ubuntu-server', os: 'ubuntu' }
	return vm.os ? vm : { ...vm, title: 'Debian', os: 'debian' }
}

export function previewRead(path, response) {
	const data = response.body?.data
	switch (path) {
		case '/v1/sys/utilization':
			response.body = { ...response.body, data: {
				...data,
				cpu: { ...data.cpu, num: 8, model: 'AMD Ryzen', temperature: 34 },
				net: data.net.map(item => ({ ...item, name: 'enp6s0' })),
				gpu: [{ index: 0, state: 'unsupported', name: 'Raven Ridge [Radeon Vega Series]' }],
			} }
			break
		case '/v1/sys/modules/cards':
			response.body.data = { modules: [] }
			break
		case '/v2/mcp/status':
		case '/v2/vuln_scan/status':
			response.status = 404
			response.body = { message: 'Module not installed' }
			break
		case '/v1/storage':
			response.body.data = data.slice(0, 1)
			break
		case '/v2/app_management/apps':
			response.body.data = { ...data, installed: [] }
			break
		case '/v2/app_management/web/appgrid':
		case '/v2/app_management/backup/runs':
		case '/v2/app_management/backup/schedules':
		case '/v2/app_management/logs/apps':
			response.body.data = []
			break
		case '/v2/virt_management/vms':
			response.body.data = data.map(previewVm)
			// Mirror the single Ubuntu shortcut while keeping all three states in the VM manager.
			response.body.previewTile = response.body.data.find(vm => vm.os === 'ubuntu')?.id
			break
		default:
			if (path.startsWith('/v2/virt_management/vms/') && data?.id)
				response.body.data = previewVm(data)
	}
}
