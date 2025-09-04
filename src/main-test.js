import { createApp } from 'vue'

const app = createApp({
  template: `
    <div style="padding: 20px;">
      <h1>Test Application</h1>
      <p>If you can see this, Vue is working!</p>
      <button @click="count++">Count: {{ count }}</button>
    </div>
  `,
  data() {
    return {
      count: 0
    }
  }
})

app.mount('#app')

console.log('Simple app mounted successfully')
