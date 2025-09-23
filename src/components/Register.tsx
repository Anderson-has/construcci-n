import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import SuccessModal from './SuccessModal';
import './Register.css';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

interface FormErrors {
  username?: string;
  email?: string;
  fullName?: string;
  password?: string;
  confirmPassword?: string;
  semester?: string;
}

const Register: React.FC<RegisterProps> = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    confirmPassword: '',
    semester: 1
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const { register, isLoading } = useAuth();

  // Simular usuarios existentes para verificación
  const existingUsers = ['admin', 'chef', 'estudiante', 'profesor', 'usuario'];

  const calculatePasswordStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (password.length >= 8) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const checkUsernameAvailability = (username: string) => {
    if (username.length < 3) {
      setUsernameAvailable(null);
      return;
    }
    
    // Simular verificación asíncrona
    setTimeout(() => {
      const isAvailable = !existingUsers.includes(username.toLowerCase());
      setUsernameAvailable(isAvailable);
    }, 500);
  };

  const validateField = (name: string, value: string): string | undefined => {
    switch (name) {
      case 'username':
        if (!value) return 'El nombre de usuario es requerido';
        if (value.length < 3) return 'El nombre de usuario debe tener al menos 3 caracteres';
        if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Solo se permiten letras, números y guiones bajos';
        return undefined;
      
      case 'email':
        if (!value) return 'El email es requerido';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Por favor ingresa un email válido';
        return undefined;
      
      case 'fullName':
        if (!value) return 'El nombre completo es requerido';
        if (value.length < 2) return 'El nombre debe tener al menos 2 caracteres';
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value)) return 'Solo se permiten letras y espacios';
        return undefined;
      
      case 'password':
        if (!value) return 'La contraseña es requerida';
        if (value.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
        return undefined;
      
      case 'confirmPassword':
        if (!value) return 'Confirma tu contraseña';
        if (value !== formData.password) return 'Las contraseñas no coinciden';
        return undefined;
      
      case 'semester':
        const semesterNum = parseInt(value);
        if (!value) return 'El semestre es requerido';
        if (isNaN(semesterNum) || semesterNum < 1 || semesterNum > 12) {
          return 'El semestre debe ser un número entre 1 y 12';
        }
        return undefined;
      
      default:
        return undefined;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    // Validar campo en tiempo real
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));

    // Verificar disponibilidad de usuario
    if (name === 'username') {
      checkUsernameAvailability(value);
    }

    // Calcular fortaleza de contraseña
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const isFormValid = () => {
    return Object.values(errors).every(error => !error) && 
           Object.values(formData).every(value => {
             if (typeof value === 'string') {
               return value.trim() !== '';
             }
             return value !== null && value !== undefined;
           }) &&
           usernameAvailable === true &&
           passwordStrength >= 3;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    
    // Validar todos los campos
    const newErrors: FormErrors = {};
    Object.keys(formData).forEach(key => {
      const value = formData[key as keyof typeof formData];
      const error = validateField(key, typeof value === 'string' ? value : value.toString());
      if (error) newErrors[key as keyof FormErrors] = error;
    });
    
    setErrors(newErrors);
    
    if (!isFormValid()) {
      return;
    }

    const success = await register(formData);
    if (success) {
      setSuccess(true);
      setShowSuccessModal(true);
      // Limpiar formulario
      setFormData({
        username: '',
        email: '',
        fullName: '',
        password: '',
        confirmPassword: '',
        semester: 1
      });
      setErrors({});
      setPasswordStrength(0);
      setUsernameAvailable(null);
    }
  };

  return (
    <div className="register-container">
      <div className="empanada-header">
        <div className="empanada-icon">🥟</div>
        <h1>Empanadas del Saber</h1>
        <p>¡Únete a nuestra comunidad de estudiantes!</p>
      </div>
      
      <div className="register-form-container">
        <form onSubmit={handleSubmit} className="register-form">
          <h2>Crear Cuenta de Estudiante</h2>
          
          <div className="personal-info-section">
            <h3>📚 Información Personal</h3>
            <div className="form-group">
              <label htmlFor="fullName">Nombre Completo</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                disabled={isLoading}
                className={errors.fullName ? 'error' : ''}
              />
              {errors.fullName && <div className="field-error">{errors.fullName}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="semester">Semestre Actual</label>
              <select
                id="semester"
                name="semester"
                value={formData.semester}
                onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})}
                disabled={isLoading}
                className={errors.semester ? 'error' : ''}
              >
                <option value={1}>1er Semestre</option>
                <option value={2}>2do Semestre</option>
                <option value={3}>3er Semestre</option>
                <option value={4}>4to Semestre</option>
                <option value={5}>5to Semestre</option>
                <option value={6}>6to Semestre</option>
                <option value={7}>7mo Semestre</option>
                <option value={8}>8vo Semestre</option>
                <option value={9}>9no Semestre</option>
                <option value={10}>10mo Semestre</option>
                <option value={11}>11vo Semestre</option>
                <option value={12}>12vo Semestre</option>
              </select>
              {errors.semester && <div className="field-error">{errors.semester}</div>}
            </div>
          </div>
          
          <div className="account-info-section">
            <h3>🔐 Información de Cuenta</h3>
            
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <div className="input-container">
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Elige un nombre de usuario"
                  disabled={isLoading}
                  className={errors.username ? 'error' : ''}
                />
                {usernameAvailable !== null && formData.username.length >= 3 && (
                  <div className={`availability-indicator ${usernameAvailable ? 'available' : 'unavailable'}`}>
                    {usernameAvailable ? '✓ Disponible' : '✗ No disponible'}
                  </div>
                )}
              </div>
              {errors.username && <div className="field-error">{errors.username}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                disabled={isLoading}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <div className="field-error">{errors.email}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                disabled={isLoading}
                className={errors.password ? 'error' : ''}
              />
              {formData.password && (
                <div className="password-strength">
                  <div className="strength-label">Fortaleza:</div>
                  <div className="strength-bar">
                    <div 
                      className={`strength-fill strength-${passwordStrength}`}
                      style={{ width: `${(passwordStrength / 6) * 100}%` }}
                    ></div>
                  </div>
                  <div className="strength-text">
                    {passwordStrength < 2 && 'Muy débil'}
                    {passwordStrength === 2 && 'Débil'}
                    {passwordStrength === 3 && 'Regular'}
                    {passwordStrength === 4 && 'Buena'}
                    {passwordStrength === 5 && 'Muy buena'}
                    {passwordStrength === 6 && 'Excelente'}
                  </div>
                </div>
              )}
              {errors.password && <div className="field-error">{errors.password}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmar Contraseña</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repite tu contraseña"
                disabled={isLoading}
                className={errors.confirmPassword ? 'error' : ''}
              />
              {errors.confirmPassword && <div className="field-error">{errors.confirmPassword}</div>}
            </div>
          </div>
          
          {success && <div className="success-message">¡Cuenta creada exitosamente! Ya puedes iniciar sesión.</div>}
          
          <button 
            type="submit" 
            className="register-button"
            disabled={isLoading || !isFormValid()}
          >
            {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>
        
        <div className="switch-form">
          <p>¿Ya tienes cuenta?</p>
          <button 
            onClick={onSwitchToLogin}
            className="switch-button"
            disabled={isLoading}
          >
            Inicia sesión aquí
          </button>
        </div>
      </div>
      
      <SuccessModal 
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        userName={formData.fullName}
        semester={formData.semester}
      />
    </div>
  );
};

export default Register;
