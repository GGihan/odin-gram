import { useState, useRef, type KeyboardEvent } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import * as Popover from '@radix-ui/react-popover';
import EmojiPicker, { Theme, type EmojiClickData } from 'emoji-picker-react';
import styles from './CommentInput.module.css';
import Button from '../Button/Button';
import { SendHorizonalIcon, SmileIcon } from 'lucide-react';

type CommentData = {
  content: string;
};

interface CommentInputProps {
  onCreateComment: (data: CommentData) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
}

export function CommentInput({
  onCreateComment,
  disabled = false,
  placeholder = 'Type a comment...',
}: CommentInputProps) {
  const [content, setContent] = useState('');
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isSubmittingRef = useRef(false);

  const handleInsertEmoji = (emojiData: EmojiClickData) => {
    const emoji = emojiData.emoji;
    const textarea = textareaRef.current;

    if (!textarea) {
      setContent((prev) => prev + emoji);
      return;
    }

    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;

    setContent((prev) => prev.slice(0, start) + emoji + prev.slice(end));

    requestAnimationFrame(() => {
      textarea.focus();
      const nextCursor = start + emoji.length;
      textarea.setSelectionRange(nextCursor, nextCursor);
    });
  };

  const handleSend = async () => {
    const trimmed = content.trim();
    if (!trimmed || disabled || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSending(true);
    setIsEmojiOpen(false);

    try {
      await onCreateComment({
        content: trimmed,
      });
      setContent('');
    } finally {
      isSubmittingRef.current = false;
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const canSend = !disabled && !isSending && content.trim().length > 0;

  return (
    <div className={styles.wrapper}>
      <div className={styles.bar}>
        <TextareaAutosize
          ref={textareaRef}
          className={styles.inputArea}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Commenting unavailable' : placeholder}
          minRows={1}
          maxRows={6}
          disabled={disabled || isSending}
        />

        <Popover.Root open={isEmojiOpen} onOpenChange={setIsEmojiOpen}>
          <Popover.Trigger asChild>
            <Button
              className={styles.actionButton}
              disabled={disabled || isSending}
              title="Insert emoji"
              aria-label="Insert emoji"
            >
              <SmileIcon className={styles.emojiIcon} aria-hidden="true" />
            </Button>
          </Popover.Trigger>

          <Popover.Portal>
            <Popover.Content
              side="top"
              align="start"
              sideOffset={10}
              className={styles.popoverContainer}
            >
              <EmojiPicker
                theme={Theme.AUTO}
                previewConfig={{ showPreview: false }}
                onEmojiClick={handleInsertEmoji}
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <Button
          className={styles.sendButton}
          onClick={() => void handleSend()}
          disabled={!canSend}
          title="Send message"
          aria-label="Send message"
        >
          <SendHorizonalIcon className={styles.sendIcon} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
