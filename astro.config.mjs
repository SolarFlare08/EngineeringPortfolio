import {defineConfig} from 'astro/config'
export default defineConfig({devToolbar:{enabled:false},base:process.env.BASE || '/',trailingSlash:'ignore'})
