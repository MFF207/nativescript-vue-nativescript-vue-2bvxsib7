<template>
  <Frame>
    <LoginView v-if="currentScreen === 'login'" :key="'login-' + resetKey" />
    <ProductListView
      v-else-if="currentScreen === 'products'"
      :key="'products-' + resetKey"
    />
    <ProductDetailView
      v-else-if="currentScreen === 'productDetail'"
      :key="'detail-' + resetKey"
      :productId="currentProductId"
    />
    <CartView v-else-if="currentScreen === 'cart'" :key="'cart-' + resetKey" />
  </Frame>
</template>

<script>
import { ref, provide } from 'vue';
import LoginView from './views/Login.vue';
import ProductListView from './views/ProductList.vue';
import ProductDetailView from './views/ProductDetail.vue';
import CartView from './views/Cart.vue';

export default {
  components: {
    LoginView,
    ProductListView,
    ProductDetailView,
    CartView,
  },
  setup() {
    const currentScreen = ref('login');
    const resetKey = ref(0);
    const currentProductId = ref(null);

    const navigateTo = (screen, params = {}) => {
      console.log(`Navigating to: ${screen}`, params);
      resetKey.value++;

      if (params.productId) {
        currentProductId.value = params.productId;
      }

      currentScreen.value = screen;
    };

    provide('navigateTo', navigateTo);

    return {
      currentScreen,
      resetKey,
      currentProductId,
    };
  },
};
</script>
