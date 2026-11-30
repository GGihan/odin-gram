import styles from './Modal.module.css';
import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import Button from '../Button/Button';
import { XIcon } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  trigger?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  bodyClassName?: string;
}

export default function Modal({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  children,
  footer,
  bodyClassName,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}

      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.content}>
          <Dialog.Close asChild>
            <Button className={styles.closeButton} aria-label="Close modal">
              <XIcon aria-hidden="true" />
            </Button>
          </Dialog.Close>

          <div className={styles.header}>
            <Dialog.Title className={styles.title}>{title}</Dialog.Title>
          </div>

          {description && (
            <Dialog.Description className={styles.description}>
              {description}
            </Dialog.Description>
          )}

          <div className={`${styles.body} flex-column ${bodyClassName ?? ''}`}>
            {children}
          </div>

          {footer && <div className={styles.footer}>{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
