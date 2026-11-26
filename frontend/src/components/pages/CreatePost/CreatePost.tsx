import { useRef, useState, type ChangeEvent } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router';
import TextareaAutosize from 'react-textarea-autosize';
import { ImagePlusIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import styles from './CreatePost.module.css';
import { apiClient, ApiError } from '@/config/api';
import { setFormApiErrors } from '@/utils/formErrors';
import { FormActions } from '@/components/ui/FormActions/FormActions';
import Button from '@/components/ui/Button/Button';
import type { AttachmentDto, AttachmentListResponse } from '@backend/api';
import { useAuth } from '@/hooks/useAuth';
import AttachmentCarousel from '@/components/ui/AttachmentCarousel/AttachmentCarousel';
import { AttachmentPreviewGrid } from '@/components/ui/AttachmentPreviewGrid/AttachmentPreviewGrid';

interface PostFormValues {
  title: string;
  content: string;
  attachmentIds: string[];
}

const MAX_IMAGES = 4;

export default function CreatePost() {
  const [attachments, setAttachments] = useState<AttachmentDto[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PostFormValues>({
    defaultValues: {
      title: '',
      content: '',
      attachmentIds: [],
    },
    reValidateMode: 'onSubmit',
  });

  const navigate = useNavigate();

  // eslint-disable-next-line react-hooks/incompatible-library
  const title = watch('title');
  const content = watch('content');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = '';

    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_IMAGES - attachments.length;
    if (remainingSlots <= 0) {
      toast.error(`You can upload up to ${MAX_IMAGES} images.`);
      return;
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);

    const uploadPayload = new FormData();
    filesToUpload.forEach((file) => {
      uploadPayload.append('files', file);
    });

    setIsUploading(true);
    try {
      const uploaded = await apiClient<AttachmentListResponse>('/attachments', {
        method: 'POST',
        body: uploadPayload,
      });

      const nextAttachments = [...attachments, ...uploaded.data];
      setAttachments(nextAttachments);
      setValue(
        'attachmentIds',
        nextAttachments.map((item) => item.id),
        { shouldDirty: true },
      );
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error('Could not upload images');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    const nextAttachments = attachments.filter(
      (item) => item.id !== attachmentId,
    );
    setAttachments(nextAttachments);
    setValue(
      'attachmentIds',
      nextAttachments.map((item) => item.id),
      { shouldDirty: true },
    );
  };

  const onSubmit: SubmitHandler<PostFormValues> = async (formData) => {
    try {
      await apiClient('/posts', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      await navigate(`/users/${user?.id}`, { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setFormApiErrors(error, setError);
      } else {
        toast.error('Could not upload post');
      }
    }
  };

  const canAddMore = attachments.length < MAX_IMAGES && !isUploading;

  return (
    <section className={`${styles.createPostContainer} flex-column`}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={`${styles.form} flex-column`}
      >
        <h2>Create Post</h2>

        <div className={styles.formGroup}>
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            {...register('title')}
            placeholder="Title"
            maxLength={50}
          />
          {errors.title && (
            <p className="error-message">{errors.title.message}</p>
          )}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="content">Content</label>
          <TextareaAutosize
            className={styles.contentInput}
            id="content"
            {...register('content')}
            placeholder="Content..."
            minRows={8}
            maxRows={8}
            maxLength={1000}
          />
          {errors.content && (
            <p className="error-message">{errors.content.message}</p>
          )}
        </div>

        <div className={styles.formGroup}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => void handleFileChange(e)}
          />

          <Button
            className={styles.addImageButton}
            onClick={() => fileInputRef.current?.click()}
            disabled={!canAddMore || isSubmitting}
            isLoading={isUploading}
          >
            <ImagePlusIcon aria-hidden="true" />
            <span>
              Add images ({attachments.length}/{MAX_IMAGES})
            </span>
          </Button>

          {errors.attachmentIds && (
            <p className="error-message">{errors.attachmentIds.message}</p>
          )}

          <AttachmentPreviewGrid
            attachments={attachments}
            onRemove={handleRemoveAttachment}
            disabled={isSubmitting || isUploading}
          />
        </div>

        <FormActions
          submitText="Create"
          isSubmitting={isSubmitting}
          disabled={isUploading}
        />
      </form>

      <div className={`${styles.previewContainer} flex-column`}>
        <h2 className={styles.previewTitle}>Preview</h2>

        <article className={`${styles.card} flex-column`}>
          <div className={`${styles.authorMeta} flex-row`}>
            <img
              className={styles.avatar}
              src={user?.profile?.avatarUrl}
              alt=""
              width="40"
              height="40"
            />
            <span className={styles.author}>{user?.profile?.displayName}</span>
            <time className={styles.timestamp} dateTime="now" title="now">
              -now
            </time>
          </div>

          <h3 className={styles.title}>{title ? title : 'Title'}</h3>

          <AttachmentCarousel
            attachments={attachments}
            className={styles.carousel}
          />

          <p className={styles.content}>
            {content ? content : 'Example post content  here'}
          </p>
        </article>
      </div>
    </section>
  );
}
