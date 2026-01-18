<template>
  <Page actionBarHidden="true">
    <GridLayout rows="auto, *" height="100%">
      <!-- Header - FIXED -->
      <StackLayout row="0" backgroundColor="#2196F3" class="p-4">
        <GridLayout columns="auto, *, auto, auto">
          <Label
            v-if="!showButtons"
            col="0"
            text="<"
            @tap="goBack"
            color="white"
            class="text-base mr-4"
            verticalAlignment="center"
          />

          <Label
            col="1"
            text="Products"
            color="white"
            class="text-xl font-bold"
            verticalAlignment="center"
          />

          <Label
            v-if="showButtons"
            col="2"
            :text="'Cart (' + cartCount + ')'"
            @tap="goToCart"
            color="white"
            class="text-sm mr-4"
            verticalAlignment="center"
          />

          <Label
            v-if="showButtons"
            col="3"
            text="Logout"
            @tap="handleLogout"
            color="white"
            class="text-sm"
            verticalAlignment="center"
          />
        </GridLayout>
      </StackLayout>

      <!-- Content Area -->
      <StackLayout row="1" backgroundColor="#f5f5f5">
        <!-- Loading State -->
        <ActivityIndicator v-if="loading" busy="true" class="mt-5" />

        <!-- Product List -->
        <ScrollView v-else>
          <StackLayout class="p-3">
            <!-- Product Card -->
            <StackLayout
              v-for="product in products"
              :key="product.id"
              @tap="goToProductDetail(product.id)"
              backgroundColor="white"
              class="p-4 mb-3 rounded-lg"
            >
              <Image
                :src="product.image"
                class="w-30 h-30 mb-3"
                stretch="aspectFit"
              />
              <Label
                :text="product.title"
                class="text-base font-bold mb-1"
                textWrap="true"
              />
              <Label
                :text="'$' + product.price.toFixed(2)"
                color="#007AFF"
                class="text-lg font-bold mt-1"
              />
              <Label
                :text="product.category"
                color="#666"
                class="text-xs mt-1 capitalize"
              />
            </StackLayout>
          </StackLayout>
        </ScrollView>
      </StackLayout>
    </GridLayout>
  </Page>
</template>

<script>
import { ref, computed, inject, onMounted } from 'vue';
import api from '../services/api';
import auth from '../services/auth';
import store from '../store';

export default {
  setup() {
    const navigateTo = inject('navigateTo');
    const products = ref([]);
    const loading = ref(true);

    const cartCount = computed(() => store.getCartCount());

    const showButtons = computed(() => {
      const loggedIn = auth.isLoggedIn();
      console.log('showButtons computed - Is logged in?', loggedIn);
      return loggedIn;
    });

    const loadProducts = () => {
      loading.value = true;

      api
        .getAllProducts()
        .then((response) => {
          products.value = response.data;
        })
        .catch((error) => {
          console.error('Error loading products:', error);
          alert('Failed to load products');
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const goBack = () => {
      navigateTo('login');
    };

    const goToProductDetail = (productId) => {
      console.log('Navigating to product detail:', productId);
      navigateTo('productDetail', { productId });
    };

    const goToCart = () => {
      if (!auth.isLoggedIn()) {
        alert('Please login to view cart');
        return;
      }

      navigateTo('cart');
    };

    const handleLogout = () => {
      auth.logout();
      store.clearUser();
      navigateTo('login');
    };

    onMounted(() => {
      loadProducts();
    });

    return {
      products,
      loading,
      cartCount,
      showButtons,
      goBack,
      goToProductDetail,
      goToCart,
      handleLogout,
    };
  },
};
</script>
