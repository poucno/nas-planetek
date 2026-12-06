import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import styles from './Modal.module.css';
import Overlay from './Overlay';

export type ModalProps = {
  isOpen: boolean;
  className?: string;
  children: ReactNode;
  onBackdropClick?: () => void;
};

const Modal = ({ isOpen, className, children, onBackdropClick }: ModalProps) =>
  createPortal(
    <Overlay
      isOpen={isOpen}
      blur
      className={styles.overlay}
      onClick={(event) => {
        if (onBackdropClick && event.target === event.currentTarget) {
          onBackdropClick();
        }
      }}
    >
      <div className={`${styles.modal} ${className ?? ''}`}>{children}</div>
    </Overlay>,
    document.body,
  );

export default Modal;
