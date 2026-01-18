<template>
  <Page actionBarHidden="true">
    <ScrollView>
      <StackLayout height="100%">
        <!-- Simplified Header -->
        <StackLayout backgroundColor="#2196F3" class="pb-8 pt-20">
          <Label
            text="Welcome Back!"
            color="white"
            class="text-3xl font-bold text-center mb-2"
          />
          <Label
            text="Sign in to your account"
            color="white"
            class="text-base text-center"
            opacity="0.9"
          />
        </StackLayout>

        <!-- Login Card -->
        <StackLayout class="p-6 -mt-6">
          <StackLayout
            backgroundColor="white"
            class="p-6 rounded-2xl"
            elevation="8"
          >
            <!-- Error Message -->
            <StackLayout
              v-if="error"
              backgroundColor="#FFEBEE"
              class="p-3 rounded-lg mb-4"
            >
              <Label
                :text="error"
                color="#D32F2F"
                class="text-sm text-center"
                textWrap="true"
              />
            </StackLayout>

            <!-- Username Field -->
            <StackLayout class="mb-4">
              <Label
                text="USERNAME"
                color="#666"
                class="text-xs font-bold mb-2"
              />
              <StackLayout backgroundColor="#F5F5F5" class="rounded-lg">
                <TextField
                  v-model="username"
                  hint="Enter your username"
                  backgroundColor="transparent"
                  class="p-4 text-base"
                  autocorrect="false"
                  autocapitalizationType="none"
                />
              </StackLayout>
            </StackLayout>

            <!-- Password Field -->
            <StackLayout class="mb-6">
              <Label
                text="PASSWORD"
                color="#666"
                class="text-xs font-bold mb-2"
              />
              <StackLayout backgroundColor="#F5F5F5" class="rounded-lg">
                <TextField
                  v-model="password"
                  hint="Enter your password"
                  secure="true"
                  backgroundColor="transparent"
                  class="p-4 text-base"
                />
              </StackLayout>
            </StackLayout>

            <!-- Login Button -->
            <Button
              text="Sign In"
              @tap="handleLogin"
              backgroundColor="#2196F3"
              color="white"
              class="p-4 rounded-lg font-bold text-base mb-4"
              height="56"
            />

            <!-- Divider -->
            <StackLayout
              orientation="horizontal"
              class="mb-4"
              horizontalAlignment="center"
            >
              <Label text="─────" color="#E0E0E0" />
              <Label text=" OR " color="#999" class="text-xs mx-2" />
              <Label text="─────" color="#E0E0E0" />
            </StackLayout>

            <!-- Browse as Guest -->
            <Button
              text="Browse as Guest"
              @tap="goToProducts"
              backgroundColor="transparent"
              color="#2196F3"
              class="p-3 rounded-lg border-2 border-primary font-semibold"
              height="50"
            />

            <!-- Test Credentials -->
            <Label
              text="Test with: mor_2314 / 83r5^_"
              color="#999"
              class="text-xs text-center mt-6"
            />
          </StackLayout>
        </StackLayout>
      </StackLayout>
    </ScrollView>
  </Page>
</template>

<script>
import { ref, inject, onMounted } from 'vue';
import api from '../services/api';
import auth from '../services/auth';
import store from '../store';

export default {
  setup() {
    const navigateTo = inject('navigateTo');
    const username = ref('');
    const password = ref('');
    const error = ref('');

    onMounted(() => {
      console.log('LoginView mounted');
      username.value = '';
      password.value = '';
      error.value = '';
    });

    const handleLogin = async () => {
      console.log('handleLogin called');
      error.value = '';

      if (!username.value || !password.value) {
        error.value = 'Please enter username and password';
        return;
      }

      try {
        const response = await api.login(username.value, password.value);
        const token = response.data.token;

        console.log('Login successful, token received');

        auth.saveAuth(token);
        const user = auth.getUser();
        store.setUser(user);

        if (user && user.userId) {
          try {
            const cartResponse = await api.getUserCart(user.userId);
            if (cartResponse.data && cartResponse.data.length > 0) {
              store.initializeCart(cartResponse.data[0]);
            }
          } catch (cartError) {
            console.log('Could not load cart, continuing anyway');
          }
        }

        navigateTo('products');
      } catch (err) {
        error.value =
          err.message || 'Invalid username or password. Please try again.';
        console.error('Login error:', err);
      }
    };

    const goToProducts = () => {
      auth.logout();
      store.clearUser();
      navigateTo('products');
    };

    return {
      username,
      password,
      error,
      handleLogin,
      goToProducts,
    };
  },
};
</script>
