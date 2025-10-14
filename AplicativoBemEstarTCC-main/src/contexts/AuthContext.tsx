import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { Alert } from 'react-native';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextData {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('@App:user');
      const token = await AsyncStorage.getItem('@App:token');

      if (storedUser && token) {
        setUser(JSON.parse(storedUser));
        api.defaults.headers.Authorization = `Bearer ${token}`;
        console.log('Sessão restaurada com sucesso');
      }
    } catch (err) {
      console.log('Erro ao carregar usuário', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    console.log('Função login chamada no contexto:', email);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;

      setUser(user);
      api.defaults.headers.Authorization = `Bearer ${token}`;

      await AsyncStorage.setItem('@App:user', JSON.stringify(user));
      await AsyncStorage.setItem('@App:token', token);

      console.log('Login realizado com sucesso:', user.email);
    } catch (err: any) {
      console.log('Erro no login', err.response?.data || err.message);
      Alert.alert('Erro', err.response?.data?.message || 'Erro no login');
      throw err;
    }
  };

  const logout = async () => {
    try {
      const token = await AsyncStorage.getItem('@App:token');
      if (token) {
        await api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
      }
      await AsyncStorage.multiRemove(['@App:user', '@App:token']);
      setUser(null);
      api.defaults.headers.Authorization = '';
      console.log('Logout realizado com sucesso');
    } catch (err) {
      console.log('Erro ao fazer logout', err);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    console.log('Função register chamada no contexto:', email);
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, user } = response.data;

      setUser(user);
      api.defaults.headers.Authorization = `Bearer ${token}`;

      await AsyncStorage.setItem('@App:user', JSON.stringify(user));
      await AsyncStorage.setItem('@App:token', token);

      console.log('Usuário registrado com sucesso:', user.name);
    } catch (err: any) {
      console.log('Erro ao registrar usuário', err.response?.data || err.message);
      Alert.alert('Erro', err.response?.data?.message || 'Erro no registro');
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};
