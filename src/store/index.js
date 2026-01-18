import { reactive } from 'nativescript-vue';

const state = reactive({
  cart: [],
  user: null,
});

export default {
  getState() {
    return state;
  },

  setUser(user) {
    state.user = user;
  },

  clearUser() {
    state.user = null;
    state.cart = [];
  },

  initializeCart(cartData) {
    if (cartData && cartData.products) {
      state.cart = cartData.products.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));
    }
  },

  addToCart(productId) {
    const existingItem = state.cart.find(
      (item) => item.productId === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      state.cart.push({
        productId,
        quantity: 1,
      });
    }
  },

  updateQuantity(productId, quantity) {
    const item = state.cart.find((item) => item.productId === productId);
    if (item) {
      item.quantity = quantity;
    }
  },

  removeFromCart(productId) {
    const index = state.cart.findIndex((item) => item.productId === productId);
    if (index !== -1) {
      state.cart.splice(index, 1);
    }
  },

  getCart() {
    return state.cart;
  },

  getCartCount() {
    return state.cart.reduce((total, item) => total + item.quantity, 0);
  },

  clearCart() {
    state.cart = [];
  },
};
