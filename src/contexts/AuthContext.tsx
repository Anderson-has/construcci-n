import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  semester: number;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

interface RegisterData {
  username: string;
  email: string;
  fullName: string;
  password: string;
  confirmPassword: string;
  semester: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Simular usuarios existentes (en una app real esto vendría de una API)
  const existingUsers = [
    { id: '1', username: 'admin', email: 'admin@algebra.com', fullName: 'Administrador', password: 'admin', semester: 1 },
    { id: '2', username: 'user', email: 'user@algebra.com', fullName: 'Usuario', password: 'user', semester: 2 },
    { id: '3', username: 'test', email: 'test@algebra.com', fullName: 'Test', password: 'test', semester: 1 },
    { id: '4', username: 'demo', email: 'demo@algebra.com', fullName: 'Demo', password: 'demo', semester: 1 }
  ];

  useEffect(() => {
    // Verificar si hay un usuario guardado en localStorage
    const savedUser = localStorage.getItem('empanada_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simular delay de API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const foundUser = existingUsers.find(u => u.username === username && u.password === password);
    
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        username: foundUser.username,
        email: foundUser.email,
        fullName: foundUser.fullName,
        semester: foundUser.semester
      };
      setUser(userData);
      localStorage.setItem('empanada_user', JSON.stringify(userData));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    setIsLoading(true);
    
    // Simular delay de API
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Validaciones básicas
    if (userData.password !== userData.confirmPassword) {
      setIsLoading(false);
      return false;
    }
    
    if (existingUsers.find(u => u.username === userData.username)) {
      setIsLoading(false);
      return false;
    }
    
    // Simular registro exitoso
    const newUser = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      fullName: userData.fullName,
      password: userData.password,
      semester: userData.semester
    };
    
    existingUsers.push(newUser);
    
    const userDataToStore = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      fullName: newUser.fullName,
      semester: newUser.semester
    };
    
    setUser(userDataToStore);
    localStorage.setItem('empanada_user', JSON.stringify(userDataToStore));
    setIsLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('empanada_user');
  };

  const value = {
    user,
    login,
    register,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
