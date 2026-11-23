import { useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import type { AttachmentDto } from '@backend/api';
import Button from '@/components/ui/Button/Button';
import styles from './AttachmentCarousel.module.css';

interface AttachmentCarouselProps {
  attachments: readonly Pick<AttachmentDto, 'id' | 'url'>[];
  className?: string;
}

export default function AttachmentCarousel({
  attachments,
  className,
}: AttachmentCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (attachments.length === 0) return null;

  const safeIndex = Math.min(activeIndex, attachments.length - 1);
  const currentAttachment = attachments[safeIndex];
  const hasMultiple = attachments.length > 1;
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < attachments.length - 1;

  return (
    <div className={`${styles.attachmentContainer} ${className ?? ''}`}>
      <img
        className={styles.attachment}
        src={currentAttachment.url}
        alt={`Attachment ${safeIndex + 1} of ${attachments.length}`}
      />

      {hasMultiple && (
        <div className={styles.attachmentControls}>
          {hasPrev && (
            <Button
              className={styles.prevButton}
              onClick={() => setActiveIndex(safeIndex - 1)}
              aria-label="Previous attachment"
              title="Previous attachment"
            >
              <ChevronLeftIcon
                className={styles.chevronIcon}
                size={32}
                aria-hidden="true"
              />
            </Button>
          )}
          {hasNext && (
            <Button
              className={styles.nextButton}
              onClick={() => setActiveIndex(safeIndex + 1)}
              aria-label="Next attachment"
              title="Next attachment"
            >
              <ChevronRightIcon
                className={styles.chevronIcon}
                size={32}
                aria-hidden="true"
              />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
