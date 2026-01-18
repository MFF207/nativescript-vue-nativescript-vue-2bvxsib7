<template>
  <Page actionBarHidden="true">
    <GridLayout rows="auto, *, auto">
      <!-- Header -->
      <StackLayout row="0" backgroundColor="#2196F3" class="p-4">
        <GridLayout columns="auto, *, auto">
          <Label
            col="0"
            text="<"
            @tap="goBack"
            color="white"
            fontSize="24"
            class="mr-4"
            verticalAlignment="center"
          />

          <Label
            col="1"
            text="Product Details"
            color="white"
            class="text-xl font-bold"
            verticalAlignment="center"
          />

          <Label
            v-if="isLoggedIn"
            col="2"
            :text="'Cart (' + cartCount + ')'"
            @tap="goToCart"
            color="white"
            class="text-sm"
            verticalAlignment="center"
          />
        </GridLayout>
      </StackLayout>

      <!-- Content Area -->
      <StackLayout row="1" backgroundColor="#F5F5F5">
        <!-- Loading State -->
        <StackLayout v-if="loading" class="p-20">
          <Label
            text="Loading..."
            fontSize="18"
            class="text-center"
            color="#2196F3"
          />
        </StackLayout>

        <!-- Product Details -->
        <ScrollView v-else>
          <StackLayout>
            <!-- Product Image Section -->
            <StackLayout backgroundColor="white" class="p-6">
              <Image
                :src="product.image"
                width="250"
                height="250"
                stretch="aspectFit"
              />
            </StackLayout>

            <!-- Product Info Card -->
            <StackLayout backgroundColor="white" class="p-5 mt-2">
              <!-- Product Title -->
              <Label
                :text="product.title"
                class="text-xl font-bold mb-3"
                textWrap="true"
              />

              <!-- Price -->
              <Label
                :text="'$' + product.price.toFixed(2)"
                color="#2196F3"
                fontSize="28"
                class="font-bold mb-3"
              />

              <!-- Rating -->
              <GridLayout v-if="product.rating" columns="auto, *" class="mb-4">
                <Label
                  col="0"
                  :text="product.rating.rate + ' / 5.0'"
                  color="#FF9500"
                  class="text-base font-semibold mr-3"
                />
                <Label
                  col="1"
                  :text="'(' + product.rating.count + ' reviews)'"
                  color="#999"
                  class="text-sm"
                  verticalAlignment="center"
                />
              </GridLayout>
            </StackLayout>

            <!-- Description Section -->
            <StackLayout backgroundColor="white" class="p-5 mt-2">
              <Label text="Description" class="text-base font-bold mb-3" />
              <Label
                :text="product.description"
                color="#666"
                class="text-sm"
                textWrap="true"
              />
            </StackLayout>

            <!-- Quantity & Add to Cart Section -->
            <StackLayout backgroundColor="white" class="p-5 mt-2 mb-2">
              <!-- Success Message -->
              <StackLayout
                v-if="successMessage"
                backgroundColor="#E8F5E9"
                class="p-3 rounded-lg mb-4"
              >
                <Label
                  :text="successMessage"
                  color="#2E7D32"
                  class="text-sm font-semibold text-center"
                />
              </StackLayout>

              <!-- Quantity Selector -->
              <Label text="Quantity" class="text-base font-semibold mb-3" />
              <GridLayout columns="*, auto, *" class="mb-5">
                <StackLayout
                  col="1"
                  orientation="horizontal"
                  horizontalAlignment="center"
                >
                  <Button
                    text="-"
                    @tap="decreaseQuantity"
                    backgroundColor="#F5F5F5"
                    color="#333"
                    fontSize="24"
                    width="50"
                    height="50"
                    class="rounded-lg"
                  />
                  <Label
                    :text="quantity"
                    backgroundColor="#E3F2FD"
                    color="#1976D2"
                    fontSize="20"
                    width="60"
                    height="50"
                    class="font-bold text-center rounded-lg mx-3"
                    verticalAlignment="center"
                  />
                  <Button
                    text="+"
                    @tap="increaseQuantity"
                    backgroundColor="#F5F5F5"
                    color="#333"
                    fontSize="24"
                    width="50"
                    height="50"
                    class="rounded-lg"
                  />
                </StackLayout>
              </GridLayout>

              <!-- Add to Cart Button -->
              <Button
                :text="'Add ' + quantity + ' to Cart'"
                @tap="addToCart"
                backgroundColor="#4CAF50"
                color="white"
                fontSize="16"
                class="p-4 rounded-lg font-bold mt-4"
                height="56"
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
  props: {
    productId: {
      type: Number,
      required: true,
    },
  },

  setup(props) {
    const navigateTo = inject('navigateTo');
    const product = ref({});
    const loading = ref(true);
    const successMessage = ref('');
    const quantity = ref(1);

    const cartCount = computed(() => store.getCartCount());
    const isLoggedIn = computed(() => auth.isLoggedIn());

    const loadProduct = () => {
      loading.value = true;
      console.log('Loading product with ID:', props.productId);

      api
        .getProductById(props.productId)
        .then((response) => {
          product.value = response.data;
          console.log('Product loaded:', product.value.title);
        })
        .catch((error) => {
          console.error('Error loading product:', error);
          alert('Failed to load product details');
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const goBack = () => {
      navigateTo('products');
    };

    const goToCart = () => {
      if (!auth.isLoggedIn()) {
        alert('Please login to view cart');
        return;
      }
      navigateTo('cart');
    };

    const increaseQuantity = () => {
      quantity.value++;
    };

    const decreaseQuantity = () => {
      if (quantity.value > 1) {
        quantity.value--;
      }
    };

    const addToCart = () => {
      console.log('Add to cart clicked with quantity:', quantity.value);

      if (!auth.isLoggedIn()) {
        alert('Please login to add items to cart');
        return;
      }

      // Add the selected quantity to cart
      for (let i = 0; i < quantity.value; i++) {
        store.addToCart(props.productId);
      }

      successMessage.value = `Added ${quantity.value} item(s) to cart!`;
      console.log('Items added to cart. Cart count:', store.getCartCount());

      // Reset quantity to 1
      quantity.value = 1;

      setTimeout(() => {
        successMessage.value = '';
      }, 2000);
    };

    onMounted(() => {
      loadProduct();
    });

    return {
      product,
      loading,
      successMessage,
      quantity,
      cartCount,
      isLoggedIn,
      goBack,
      goToCart,
      increaseQuantity,
      decreaseQuantity,
      addToCart,
    };
  },
};
</script>
