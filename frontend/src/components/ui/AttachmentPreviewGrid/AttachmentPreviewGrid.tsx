import { XIcon } from 'lucide-react';
import styles from './AttachmentPreviewGrid.module.css';
import type { AttachmentDto } from '@backend/api';
import Button from '../Button/Button';

interface AttachmentPreviewGridProps {
  attachments: AttachmentDto[];
  onRemove: (attachmentId: string) => void;
  disabled?: boolean;
  className?: string;
}

export function AttachmentPreviewGrid({
  attachments,
  onRemove,
  disabled = false,
  className,
}: AttachmentPreviewGridProps) {
  if (attachments.length === 0) return null;

  return (
    <ul className={`${styles.previewGrid} ${className ?? ''} flex-row`}>
      {attachments.map((attachment, index) => (
        <li key={attachment.id} className={styles.previewItem}>
          <img
            src={attachment.url}
            alt={`Attachment preview ${index + 1}`}
            className={styles.previewImage}
          />
          <Button
            className={styles.removeButton}
            onClick={() => onRemove(attachment.id)}
            disabled={disabled}
            aria-label={`Remove image ${index + 1}`}
            title="Remove image"
          >
            <XIcon className={styles.xIcon} aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
