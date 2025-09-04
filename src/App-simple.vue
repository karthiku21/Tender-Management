<template>
  <div id="app">
    <h1>Simple App Test</h1>
    <p>If you see this, Vue is working!</p>
    <button @click="count++">Count: {{ count }}</button>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'App',
  setup() {
    const count = ref(0)
    
    console.log('App component setup called')
    
    return {
      count
    }
  }
}
</script>

<style>
#app {
  font-family: Arial, sans-serif;
  padding: 20px;
}
</style>
