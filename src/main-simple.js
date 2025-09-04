import { createApp } from 'vue'
import App from './App-simple.vue'

console.log('Main.js is loading...')

const app = createApp(App)

console.log('App created:', app)

app.mount('#app')

console.log('App mounted successfully')
