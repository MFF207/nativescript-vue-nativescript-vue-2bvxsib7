import { decode } from 'base-64';
import { ApplicationSettings } from '@nativescript/core';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';

export default {
  decodeToken(token) {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid token format');
      }

      const payload = parts[1];
      const decodedPayload = decode(payload);
      const parsedPayload = JSON.parse(decodedPayload);

      return parsedPayload;
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  },

  saveAuth(token) {
    const decoded = this.decodeToken(token);
    if (decoded && decoded.sub) {
      ApplicationSettings.setString(TOKEN_KEY, token);
      ApplicationSettings.setString(
        USER_KEY,
        JSON.stringify({
          userId: decoded.sub,
          username: decoded.user,
        })
      );
      return true;
    }
    return false;
  },

  getToken() {
    return ApplicationSettings.getString(TOKEN_KEY);
  },

  getUser() {
    const userData = ApplicationSettings.getString(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  logout() {
    ApplicationSettings.remove(TOKEN_KEY);
    ApplicationSettings.remove(USER_KEY);
  },
};
