import type { ProfileUpdateData } from '@/hooks/useUser';
import type { ProfileBaseDto } from '@backend/api';
import styles from './EditProfile.module.css';
import Button from '@/components/ui/Button/Button';
import TextareaAutosize from 'react-textarea-autosize';
import { useRef, useState } from 'react';
import { FormActions } from '@/components/ui/FormActions/FormActions';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { ApiError } from '@/config/api';
import { setFormApiErrors } from '@/utils/formErrors';

interface EditProfileProps {
  userProfile: ProfileBaseDto | null;
  onEditProfile: (updateData: ProfileUpdateData) => Promise<void>;
  onEditAvatar: (avatarFile: File) => Promise<void>;
  onDeleteAvatar: () => Promise<void>;
}

interface ProfileFormValues {
  displayName?: string;
  bio?: string;
}

export default function EditProfile({
  userProfile,
  onEditProfile,
  onEditAvatar,
  onDeleteAvatar,
}: EditProfileProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    defaultValues: {
      displayName: '',
      bio: '',
    },
    values: userProfile
      ? {
          displayName: userProfile.displayName ?? '',
          bio: userProfile.bio ?? '',
        }
      : undefined,
    reValidateMode: 'onSubmit',
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = '';

    setIsUploading(true);
    try {
      await onEditAvatar(file);
    } catch {
      // empty
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAvatar = async () => {
    setIsDeleting(true);
    try {
      await onDeleteAvatar();
    } catch {
      // empty
    } finally {
      setIsDeleting(false);
    }
  };

  const onSubmit: SubmitHandler<ProfileFormValues> = async (formData) => {
    try {
      await onEditProfile(formData);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setFormApiErrors(error, setError);
      }
    }
  };

  return (
    <div className={`${styles.editContainer} flex-column`}>
      <div className={`${styles.avatarContainer} flex-column`}>
        <img
          className={styles.avatar}
          src={userProfile?.avatarUrl}
          alt=""
          width="120"
          height="120"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          hidden
        />

        <Button
          className={styles.editButton}
          isLoading={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          Change avatar
        </Button>

        <Button
          className={styles.deleteButton}
          isLoading={isDeleting}
          onClick={handleDeleteAvatar}
        >
          Remove avatar
        </Button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className={`${styles.form} flex-column`}
      >
        <div className={styles.formGroup}>
          <label htmlFor="displayName">Display name</label>
          <input
            id="displayName"
            type="text"
            {...register('displayName')}
            placeholder="Name"
            maxLength={30}
          />
          {errors.displayName && (
            <p className="error-message">{errors.displayName.message}</p>
          )}
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="bio">Bio</label>
          <TextareaAutosize
            className={styles.bioInput}
            id="bio"
            {...register('bio')}
            placeholder="Bio..."
            minRows={4}
            maxRows={6}
            maxLength={100}
          />
          {errors.bio && <p className="error-message">{errors.bio.message}</p>}
        </div>

        <FormActions submitText="Save" isSubmitting={isSubmitting} />
      </form>
    </div>
  );
}
