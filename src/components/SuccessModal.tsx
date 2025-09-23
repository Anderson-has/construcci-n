import React from 'react';
import './SuccessModal.css';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  semester: number;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose, userName, semester }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="success-animation">
          <div className="checkmark">
            <div className="checkmark-circle">
              <div className="checkmark-stem"></div>
              <div className="checkmark-kick"></div>
            </div>
          </div>
        </div>
        
        <h2>¡Cuenta Creada Exitosamente! 🎉</h2>
        
        <div className="success-details">
          <p>¡Bienvenido a <strong>Empanadas del Saber</strong>, <strong>{userName}</strong>!</p>
          <p>Estudiante de <strong>{semester}° Semestre</strong> - Tu cuenta ha sido creada correctamente.</p>
          <p>Ya puedes acceder a todas las funcionalidades del tablero de álgebra adaptadas a tu nivel académico.</p>
        </div>
        
        <div className="modal-actions">
          <button onClick={onClose} className="continue-button">
            ¡Comenzar a Aprender!
          </button>
        </div>
        
        <div className="celebration-emojis">
          <span className="emoji">🥟</span>
          <span className="emoji">📚</span>
          <span className="emoji">🧮</span>
          <span className="emoji">🏆</span>
          <span className="emoji">🎯</span>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
