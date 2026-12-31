type FileDetails = Pick<File, 'name' | 'size' | 'type'>

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes % 1024 ? 1 : 0) + ' KiB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MiB'
}

export function validateFiles(files: readonly FileDetails[], { accept = '', maxBytes, maxFiles }: {
  accept?: string; maxBytes: number; maxFiles: number
}): string {
  if (files.length > maxFiles) return `Choose at most ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'}.`
  const types = accept.split(',').map(type => type.trim().toLowerCase()).filter(Boolean)
  for (const file of files) {
    if (file.size > maxBytes) return `Each file must be ${formatFileSize(maxBytes)} or smaller.`
    if (!file.size) return 'Choose a file that is not empty.'
    if (types.length && !types.some(type => type.startsWith('.') ? file.name.toLowerCase().endsWith(type)
      : type.endsWith('/*') ? file.type.toLowerCase().startsWith(type.slice(0, -1)) : file.type.toLowerCase() === type)) {
      return 'Unsupported file type. Choose ' + types.join(', ') + '.'
    }
  }
  return ''
}
