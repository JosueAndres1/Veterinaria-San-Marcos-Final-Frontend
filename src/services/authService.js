import api from './api';

const AuthService = {
  login(username, password) {
    return api.post('/api/auth/login', { username, password });
  },
  logout(refreshToken) {
    return api.post('/api/auth/logout', { refreshToken });
  },
};

export default AuthService;
