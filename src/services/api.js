import { Http } from '@nativescript/core';

const API_BASE_URL = 'https://fakestoreapi.com';

function parseResponse(response) {
  try {
    const contentString = response.content.toString();

    try {
      return JSON.parse(contentString);
    } catch (jsonError) {
      console.log('Response is not JSON, treating as error message');
      throw new Error(contentString);
    }
  } catch (error) {
    console.error('Error parsing response:', error);
    throw error;
  }
}

export default {
  async login(username, password) {
    try {
      console.log('Attempting login with:', username);

      const response = await Http.request({
        url: `${API_BASE_URL}/auth/login`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        content: JSON.stringify({
          username,
          password,
        }),
      });

      console.log('Login response received');
      const data = parseResponse(response);

      return { data };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  async getAllProducts() {
    try {
      const response = await Http.request({
        url: `${API_BASE_URL}/products`,
        method: 'GET',
      });

      const data = parseResponse(response);
      return { data };
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  },

  async getProductById(id) {
    try {
      const response = await Http.request({
        url: `${API_BASE_URL}/products/${id}`,
        method: 'GET',
      });

      const data = parseResponse(response);
      return { data };
    } catch (error) {
      console.error('Get product error:', error);
      throw error;
    }
  },

  async getUserCart(userId) {
    try {
      const response = await Http.request({
        url: `${API_BASE_URL}/carts/user/${userId}`,
        method: 'GET',
      });

      const data = parseResponse(response);
      return { data };
    } catch (error) {
      console.error('Get cart error:', error);
      throw error;
    }
  },
};
