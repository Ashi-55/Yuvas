export const useEmbed = () => { try { return window.self !== window.top } catch { return true } }
