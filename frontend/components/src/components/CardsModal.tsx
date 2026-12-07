import { type ReactNode } from 'react';
import styles from './CardsModal.module.css';
import GameButton from './GameButton';
import Modal from './Modal';

export type CardsModalBackButton = {
  onClick: () => void;
  label?: ReactNode;
};

export type CardsModalProps = {
  isOpen: boolean;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  backButton?: CardsModalBackButton;
  cardsClassName?: string;
  onBackdropClick?: () => void;
};

const CardsModal = ({
  isOpen,
  eyebrow,
  title,
  description,
  children,
  footer,
  backButton,
  cardsClassName,
  onBackdropClick,
}: CardsModalProps) => {
  return (
    <Modal
      isOpen={isOpen}
      className={`${styles.modal} ${backButton ? styles.withBack : ''}`}
      onBackdropClick={onBackdropClick}
    >
      {backButton && (
        <div className={styles.backRow}>
          <GameButton type="back" onClick={backButton.onClick} label={backButton.label} />
        </div>
      )}
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
      {children !== undefined && children !== null && children !== false && (
        <div className={`${styles.cards} ${cardsClassName ?? ''}`.trim()}>{children}</div>
      )}
      {footer !== undefined && footer !== null && footer !== false && (
        <div className={styles.footer}>{footer}</div>
      )}
    </Modal>
  );
};

export default CardsModal;
