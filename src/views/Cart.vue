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
            text="My Cart"
            color="white"
            class="text-xl font-bold"
            verticalAlignment="center"
          />

          <Label
            col="2"
            text="Logout"
            @tap="handleLogout"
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

        <!-- Empty Cart State -->
        <StackLayout v-else-if="cartItems.length === 0" class="p-10">
          <Label
            text="Your cart is empty"
            class="text-xl font-bold text-center mb-2"
          />
          <Label
            text="Add some products to get started!"
            color="#999"
            class="text-sm text-center mb-8"
          />
          <Button
            text="Continue Shopping"
            @tap="goBack"
            backgroundColor="#2196F3"
            color="white"
            class="p-4 rounded-lg font-semibold"
            height="50"
          />
        </StackLayout>

        <!-- Cart Items -->
        <ScrollView v-else>
          <StackLayout class="p-4">
            <!-- Cart Summary Badge -->
            <StackLayout backgroundColor="#E3F2FD" class="p-3 rounded-lg mb-4">
              <Label
                :text="
                  totalItems +
                  ' item' +
                  (totalItems !== 1 ? 's' : '') +
                  ' in your cart'
                "
                color="#1976D2"
                class="text-sm font-semibold text-center"
              />
            </StackLayout>

            <!-- Cart Item Card -->
            <StackLayout
              v-for="item in cartItems"
              :key="item.product.id"
              backgroundColor="white"
              class="p-4 mb-3 rounded-xl"
              elevation="2"
            >
              <GridLayout columns="100, *" rows="auto, auto, auto">
                <!-- Product Image -->
                <Image
                  col="0"
                  row="0"
                  rowSpan="3"
                  :src="item.product.image"
                  width="90"
                  height="90"
                  class="mr-3"
                  stretch="aspectFit"
                />

                <!-- Product Title -->
                <Label
                  col="1"
                  row="0"
                  :text="item.product.title"
                  class="text-base font-bold mb-2"
                  textWrap="true"
                />

                <!-- Price -->
                <Label
                  col="1"
                  row="1"
                  :text="'$' + item.product.price.toFixed(2) + ' each'"
                  color="#2196F3"
                  class="text-sm font-semibold mb-3"
                />

                <!-- Quantity Controls & Remove -->
                <GridLayout col="1" row="2" columns="*, auto">
                  <!-- Quantity Controls -->
                  <StackLayout col="0" orientation="horizontal">
                    <Button
                      text="-"
                      @tap="decreaseQuantity(item)"
                      backgroundColor="#F5F5F5"
                      color="#333"
                      fontSize="20"
                      width="40"
                      height="40"
                      class="rounded-lg"
                    />
                    <Label
                      :text="item.quantity"
                      backgroundColor="#E3F2FD"
                      color="#1976D2"
                      width="48"
                      height="40"
                      fontSize="16"
                      class="font-bold text-center rounded-lg mx-2"
                      verticalAlignment="center"
                    />
                    <Button
                      text="+"
                      @tap="increaseQuantity(item)"
                      backgroundColor="#F5F5F5"
                      color="#333"
                      fontSize="20"
                      width="40"
                      height="40"
                      class="rounded-lg"
                    />
                  </StackLayout>

                  <!-- Remove Button -->
                  <Label
                    col="1"
                    text="×"
                    @tap="removeItem(item.product.id)"
                    color="#FF3B30"
                    fontSize="32"
                    verticalAlignment="center"
                    horizontalAlignment="right"
                  />
                </GridLayout>
              </GridLayout>

              <!-- Divider -->
              <StackLayout
                backgroundColor="#E0E0E0"
                height="1"
                class="mt-3 mb-2"
              />

              <!-- Item Subtotal -->
              <GridLayout columns="*, auto">
                <Label col="0" text="Subtotal" color="#666" class="text-sm" />
                <Label
                  col="1"
                  :text="'$' + (item.product.price * item.quantity).toFixed(2)"
                  class="text-base font-bold"
                />
              </GridLayout>
            </StackLayout>
          </StackLayout>
        </ScrollView>
      </StackLayout>

      <!-- Checkout Footer (Sticky) -->
      <StackLayout
        v-if="cartItems.length > 0"
        row="2"
        backgroundColor="white"
        class="p-4"
        elevation="8"
      >
        <!-- Order Summary -->
        <GridLayout columns="*, auto" class="mb-3">
          <StackLayout col="0">
            <Label text="Order Total" color="#666" class="text-sm mb-1" />
            <Label
              :text="totalItems + ' item' + (totalItems !== 1 ? 's' : '')"
              color="#999"
              class="text-xs"
            />
          </StackLayout>
          <Label
            col="1"
            :text="'$' + totalPrice.toFixed(2)"
            color="#2196F3"
            fontSize="24"
            class="font-bold"
            verticalAlignment="center"
          />
        </GridLayout>

        <!-- Checkout Button -->
        <Button
          text="Proceed to Checkout"
          @tap="handleCheckout"
          backgroundColor="#4CAF50"
          color="white"
          fontSize="16"
          class="p-4 rounded-lg font-bold"
          height="56"
        />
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
    const cartItems = ref([]);
    const loading = ref(true);

    const loadCartItems = async () => {
      try {
        loading.value = true;
        const cart = store.getCart();

        const itemsWithDetails = await Promise.all(
          cart.map(async (cartItem) => {
            const response = await api.getProductById(cartItem.productId);
            return {
              product: response.data,
              quantity: cartItem.quantity,
            };
          })
        );

        cartItems.value = itemsWithDetails;
      } catch (error) {
        console.error('Error loading cart:', error);
        alert('Failed to load cart items');
      } finally {
        loading.value = false;
      }
    };

    const goBack = () => {
      navigateTo('products');
    };

    const handleLogout = () => {
      auth.logout();
      store.clearUser();
      navigateTo('login');
    };

    const increaseQuantity = (item) => {
      store.updateQuantity(item.product.id, item.quantity + 1);
      item.quantity += 1;
    };

    const decreaseQuantity = (item) => {
      if (item.quantity > 1) {
        store.updateQuantity(item.product.id, item.quantity - 1);
        item.quantity -= 1;
      } else {
        removeItem(item.product.id);
      }
    };

    const removeItem = (productId) => {
      store.removeFromCart(productId);
      cartItems.value = cartItems.value.filter(
        (item) => item.product.id !== productId
      );
    };

    const handleCheckout = () => {
      alert({
        title: 'Checkout',
        message: `Total: $${totalPrice.value.toFixed(
          2
        )}\n\nCheckout functionality would be implemented here!`,
        okButtonText: 'OK',
      });
    };

    const totalItems = computed(() => {
      return cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
    });

    const totalPrice = computed(() => {
      return cartItems.value.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
      );
    });

    onMounted(() => {
      loadCartItems();
    });

    return {
      cartItems,
      loading,
      goBack,
      handleLogout,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      handleCheckout,
      totalItems,
      totalPrice,
    };
  },
};
</script>
