import { usePost } from '@/hooks/usePost';
import styles from './EditPost.module.css';
import { useForm, useWatch, type SubmitHandler } from 'react-hook-form';
import LoadingSpinner from '@/components/ui/LoadingSpinner/LoadingSpinner';
import TextareaAutosize from 'react-textarea-autosize';
import { ApiError } from '@/config/api';
import { setFormApiErrors } from '@/utils/formErrors';
import { FormActions } from '@/components/ui/FormActions/FormActions';
import { formatCompactDate, formatFullDate } from '@/utils/formatDate';
import AttachmentCarousel from '@/components/ui/AttachmentCarousel/AttachmentCarousel';
import { Navigate, useNavigate, useParams } from 'react-router';
import { mutate } from 'swr';
import { useAuth } from '@/hooks/useAuth';

interface PostUpdateFormValues {
  title: string;
  content: string;
}

export default function EditPost() {
  const { postId } = useParams<{ postId: string }>();
  // const navigate = useNavigate();

  const { post, postError, isLoadingPost, editPost } = usePost(postId);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PostUpdateFormValues>({
    defaultValues: {
      title: '',
      content: '',
    },
    values: post
      ? {
          title: post.title,
          content: post.content,
        }
      : undefined,
    resetOptions: {
      keepDirtyValues: true, // prevents background SWR revalidation from overwriting user typing
    },
    reValidateMode: 'onSubmit',
  });

  const [title, content] = useWatch({
    control,
    name: ['title', 'content'],
  });

  const onSubmit: SubmitHandler<PostUpdateFormValues> = async (formData) => {
    try {
      await editPost(formData);

      // await navigate('/', { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setFormApiErrors(error, setError);
      }
    }
  };

  // if (!postId) {
  //   return <Navigate to="/" replace />;
  // }

  if (postError) return <div>{'Failed to load post'}</div>;

  if (isLoadingPost || !post) {
    return (
      <div className="loading-container">
        <LoadingSpinner size="3rem" />
      </div>
    );
  }

  return (
    <section className={`${styles.editPostContainer} flex-column`}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={`${styles.form} flex-column`}
      >
        <h2>Edit Post</h2>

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

        <FormActions submitText="Save" isSubmitting={isSubmitting} />
      </form>

      <div className={`${styles.previewContainer} flex-column`}>
        <h2 className={styles.previewTitle}>Preview</h2>

        <article className={`${styles.card} flex-column`}>
          <div className={`${styles.authorMeta} flex-row`}>
            <img
              className={styles.avatar}
              src={post.author?.profile?.avatarUrl}
              alt=""
              width="40"
              height="40"
            />
            <span className={styles.author}>
              {post.author?.profile?.displayName}
            </span>
            <time
              className={styles.timestamp}
              dateTime={post.createdAt}
              title={formatFullDate(post.createdAt)}
            >
              {`-${formatCompactDate(post.createdAt)}`}
            </time>
          </div>

          <h3 className={styles.title}>{title}</h3>

          <AttachmentCarousel
            attachments={post.attachments}
            className={styles.carousel}
          />

          <p className={styles.content}>{content}</p>
        </article>
      </div>
    </section>
  );
}
