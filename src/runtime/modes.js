const flags = new URLSearchParams(location.search)
export const testing = flags.has('qa')
export const inspect = testing || flags.has('audit')
export const screening = flags.has('cinema') && !testing
export const assembly = screening || flags.get('assembly') === '1'
