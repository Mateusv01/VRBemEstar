import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ✅ Cria instância base da API
const api = axios.create({
  baseURL: 'http://26.226.79.125/:3000/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Interceptor para adicionar token JWT automaticamente
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config; 
  },
  (error) => Promise.reject(error)
);

// ===========================
// 🚀 FUNÇÕES DE AUTENTICAÇÃO
// ===========================

// 🔹 Registrar novo usuário
export const registerUser = async (name, email, password) => {
  try {
    const response = await api.post('/auth/register', { name, email, password });
    const { token, user } = response.data;

    // Salva token localmente
    await AsyncStorage.setItem('token', token);
    console.log('Usuário registrado:', user);
    return user;
  } catch (error) {
    console.error('Erro ao registrar usuário:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Fazer login normal (email/senha)
export const loginUser = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;

    await AsyncStorage.setItem('token', token);
    console.log('Login realizado com sucesso:', user);
    return user;
  } catch (error) {
    console.error('Erro no login:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Login com Google
export const googleLogin = async (googleToken, name, email) => {
  try {
    const response = await api.post('/auth/google-login', {
      googleToken,
      name,
      email,
    });
    const { token, user } = response.data;
    await AsyncStorage.setItem('token', token);
    return user;
  } catch (error) {
    console.error('Erro no login Google:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Logout (invalidar token)
export const logoutUser = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    await api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
    await AsyncStorage.removeItem('token');
    console.log('Logout realizado com sucesso');
  } catch (error) {
    console.error('Erro ao fazer logout:', error.response?.data || error.message);
  }
};

// ===========================
// 😄 FUNÇÕES DE HUMOR
// ===========================

// 🔹 Registrar humor
export const registerMood = async (moodType, level, shortDescription) => {
  try {
    const response = await api.post('/mood', {
      moodType,
      level,
      shortDescription,
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao registrar humor:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Buscar registros de humor
export const getMoods = async () => {
  try {
    const response = await api.get('/mood');
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar registros de humor:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Buscar estatísticas
export const getMoodStats = async () => {
  try {
    const response = await api.get('/mood/stats');
    return response.data;
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Atualizar registro de humor
export const updateMood = async (id, moodType, level, shortDescription) => {
  try {
    const response = await api.put(`/mood/${id}`, {
      moodType,
      level,
      shortDescription,
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao atualizar humor:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Deletar registro de humor
export const deleteMood = async (id) => {
  try {
    await api.delete(`/mood/${id}`);
    console.log('Registro deletado com sucesso');
  } catch (error) {
    console.error('Erro ao deletar humor:', error.response?.data || error.message);
    throw error;
  }
};

// 🔹 Buscar tipos de humor
export const getMoodTypes = async () => {
  try {
    const response = await api.get('/mood-types');
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar tipos de humor:', error.response?.data || error.message);
    throw error;
  }
};

export default api;
