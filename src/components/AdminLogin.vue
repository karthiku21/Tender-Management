<template>
  <div class="admin-login-container">
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-6">
          <div class="card shadow">
            <div class="card-header bg-danger text-white text-center">
              <h4><i class="bi bi-shield-lock"></i> Admin Login</h4>
            </div>
            <div class="card-body">
              <form @submit.prevent="handleAdminLogin">
                <div class="mb-3">
                  <label for="username" class="form-label">Username</label>
                  <input 
                    type="text" 
                    class="form-control" 
                    id="username"
                    v-model="loginData.username"
                    required
                    placeholder="Enter admin username"
                  >
                </div>
                <div class="mb-3">
                  <label for="password" class="form-label">Password</label>
                  <input 
                    type="password" 
                    class="form-control" 
                    id="password"
                    v-model="loginData.password"
                    required
                    placeholder="Enter admin password"
                  >
                </div>
                <div v-if="errorMessage" class="alert alert-danger">
                  {{ errorMessage }}
                </div>
                <div class="d-grid">
                  <button type="submit" class="btn btn-danger" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    Login as Admin
                  </button>
                </div>
              </form>
            </div>
            <div class="card-footer text-muted text-center">
              <small>Admin access required for contract management</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'

export default {
  name: 'AdminLogin',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const toast = useToast()
    
    const loginData = ref({
      username: '',
      password: ''
    })
    
    const errorMessage = ref('')
    const loading = ref(false)
    
    const handleAdminLogin = async () => {
      loading.value = true
      errorMessage.value = ''
      
      try {
        // Check admin credentials
        if (loginData.value.username === 'admin' && loginData.value.password === '1234') {
          // Set admin role in user store
          userStore.setAdminRole(true)
          
          // Store admin session
          localStorage.setItem('adminSession', JSON.stringify({
            isAdmin: true,
            loginTime: new Date().toISOString(),
            username: 'admin'
          }))
          
          console.log('Admin login successful')
          
          // Show success toast
          toast.success('Admin login successful! Welcome to Admin Portal')
          
          // Redirect to admin dashboard
          router.push({ name: 'AdminDashboard' })
        } else {
          errorMessage.value = 'Invalid admin credentials. Please try again.'
          toast.error('Invalid admin credentials')
        }
      } catch (error) {
        console.error('Admin login error:', error)
        errorMessage.value = 'Login failed. Please try again.'
        toast.error('Login failed. Please try again.')
      } finally {
        loading.value = false
      }
    }
    
    return {
      loginData,
      errorMessage,
      loading,
      handleAdminLogin
    }
  }
}
</script>

<style scoped>
.admin-login-container {
  min-height: 80vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
}

.card {
  border: none;
  border-radius: 15px;
}

.card-header {
  border-radius: 15px 15px 0 0 !important;
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%) !important;
}

.btn-danger {
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  border: none;
  border-radius: 10px;
  padding: 12px;
  font-weight: 600;
}

.form-control {
  border-radius: 10px;
  padding: 12px;
  border: 2px solid #e9ecef;
  transition: all 0.3s ease;
}

.form-control:focus {
  border-color: #dc3545;
  box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
}

.bi {
  font-size: 1.2em;
}
</style>
