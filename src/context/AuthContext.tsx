import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthState, User, RegisteredUser } from '../types';
import { authAPI } from '../services/api';

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
};

type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'LOGIN_FAILURE' }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE_SESSION'; payload: { user: User; token: string } };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, isLoading: true };
    case 'LOGIN_SUCCESS':
      return {
        user: action.payload.user,
        token: action.payload.token,
        isLoading: false,
        isAuthenticated: true,
      };
    case 'LOGIN_FAILURE':
      return { ...state, isLoading: false };
    case 'LOGOUT':
      return { ...initialState, isLoading: false };
    case 'RESTORE_SESSION':
      return {
        user: action.payload.user,
        token: action.payload.token,
        isLoading: false,
        isAuthenticated: true,
      };
    default:
      return state;
  }
}

interface AuthContextValue {
  state: AuthState;
  login: (username: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, username: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
}

const REGISTERED_USERS_KEY = 'void_registered_users';

function generateId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

async function getRegisteredUsers(): Promise<RegisteredUser[]> {
  try {
    const json = await AsyncStorage.getItem(REGISTERED_USERS_KEY);
    if (json) return JSON.parse(json);
  } catch {}
  return [];
}

async function saveRegisteredUsers(users: RegisteredUser[]) {
  try {
    await AsyncStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
  } catch {}
}

const DEMO_USERS = [
  { username: 'emilys', password: 'emilyspass' },
  { username: 'hannah', password: 'hannahpass' },
  { username: 'michael', password: 'michaelpass' },
];

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const token = await AsyncStorage.getItem('void_token');
      const userJson = await AsyncStorage.getItem('void_user');
      if (token && userJson) {
        const user: User = JSON.parse(userJson);
        dispatch({ type: 'RESTORE_SESSION', payload: { user, token } });
      } else {
        dispatch({ type: 'LOGIN_FAILURE' });
      }
    } catch {
      dispatch({ type: 'LOGIN_FAILURE' });
    }
  };

  const login = async (username: string, password: string): Promise<string | null> => {
    dispatch({ type: 'LOGIN_START' });

    try {
      const registeredUsers = await getRegisteredUsers();
      const localUser = registeredUsers.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );

      if (localUser) {
        const user: User = {
          id: localUser.id,
          username: localUser.username,
          email: localUser.email,
          firstName: localUser.name.split(' ')[0] || localUser.name,
          lastName: localUser.name.split(' ').slice(1).join(' ') || '',
          image: '',
          accessToken: 'local_token',
        };
        const token = 'local_token_' + generateId();
        await AsyncStorage.setItem('void_token', token);
        await AsyncStorage.setItem('void_user', JSON.stringify(user));
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } });
        return null;
      }

      const isDemoUser = DEMO_USERS.find(
        (u) => u.username === username && u.password === password
      );

      if (isDemoUser) {
        const userData = await authAPI.login(username, password);
        if (userData.accessToken) {
          await AsyncStorage.setItem('void_token', userData.accessToken);
          await AsyncStorage.setItem('void_user', JSON.stringify(userData));
          dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userData, token: userData.accessToken } });
          return null;
        }
      }

      const userData = await authAPI.login(username, password);
      if (userData.accessToken) {
        await AsyncStorage.setItem('void_token', userData.accessToken);
        await AsyncStorage.setItem('void_user', JSON.stringify(userData));
        dispatch({ type: 'LOGIN_SUCCESS', payload: { user: userData, token: userData.accessToken } });
        return null;
      }

      return 'Username atau password salah';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login gagal';
      dispatch({ type: 'LOGIN_FAILURE' });
      return message;
    }
  };

  const register = async (
    name: string,
    email: string,
    username: string,
    password: string
  ): Promise<string | null> => {
    try {
      const registeredUsers = await getRegisteredUsers();
      const exists = registeredUsers.some(
        (u) => u.username.toLowerCase() === username.toLowerCase()
      );
      if (exists) {
        return 'Username sudah digunakan, silakan pilih username lain';
      }

      const newUser: RegisteredUser = {
        id: generateId(),
        name,
        email,
        username,
        password,
      };

      registeredUsers.push(newUser);
      await saveRegisteredUsers(registeredUsers);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Pendaftaran gagal';
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['void_token', 'void_user']);
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
