import { useState } from 'react';
import { useNavigate } from 'react-router';
import { LogOutIcon } from 'lucide-react';
import styles from './ProfileBanner.module.css';
import Button from '@/components/ui/Button/Button';
import Modal from '@/components/ui/Modal/Modal';
import EditProfile from '@/components/modals/EditProfile/EditProfile';
import Followers from '@/components/modals/Followers/Followers';
import Following from '@/components/modals/Following/Following';
import { useAuth } from '@/hooks/useAuth';
import { useViewerSelector } from '@/hooks/useViewerContext';
import { useFollowing, useFollowOutgoingRequests } from '@/hooks/useFollows';
import { useMediaQuery } from '@/hooks/userMediaQuery';
import type { ProfileUpdateData } from '@/hooks/useUser';
import type { UserPageDataDto } from '@backend/api';

interface ProfileBannerProps {
  user: UserPageDataDto;
  onEditProfile: (updateData: ProfileUpdateData) => Promise<void>;
  onEditAvatar: (avatarFile: File) => Promise<void>;
  onDeleteAvatar: () => Promise<void>;
}

export default function ProfileBanner({
  user,
  onEditProfile,
  onEditAvatar,
  onDeleteAvatar,
}: ProfileBannerProps) {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width: 1023px)');

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isFollowersOpen, setIsFollowersOpen] = useState(false);
  const [isFollowingOpen, setIsFollowingOpen] = useState(false);
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const { createRequest, cancelRequest } = useFollowOutgoingRequests(false);
  const { removeFollow } = useFollowing(undefined, false);

  const isFollowedByMe = useViewerSelector(
    (state) => state.users?.[user.id]?.isFollowing ?? false,
  );

  const hasPendingRequest = useViewerSelector(
    (state) => state.users?.[user.id]?.hasPendingRequest ?? false,
  );

  const handleLogout = async () => {
    await logout();
    await navigate('/login', { replace: true });
  };

  const handleFollow = async () => {
    if (isSubmittingRequest) return;

    try {
      setIsSubmittingRequest(true);

      if (isFollowedByMe) {
        await removeFollow(user.id);
      } else if (hasPendingRequest) {
        await cancelRequest(user.id);
      } else {
        await createRequest(user.id);
      }
    } catch {
      // Handled by toast/rollback inside the hook
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const hasBio = Boolean(user.profile?.bio);
  const isSelf = user.id === currentUser?.id;

  return (
    <div className={styles.bannerContainer}>
      <img
        className={`${styles.avatar} flex-row`}
        src={user.profile?.avatarUrl}
        alt=""
      />

      <h1 className={styles.displayName}>{user.profile?.displayName}</h1>

      <ul className={styles.stats}>
        <li className={`${styles.statItem} flex-row`}>
          <strong className={styles.count}>{user._count.posts}</strong>
          <span>posts</span>
        </li>
        <li className={`${styles.statItem} flex-row`}>
          <strong className={styles.count}>{user._count.comments}</strong>
          <span>comments</span>
        </li>
        <li className={`${styles.statItem} flex-row`}>
          <Modal
            open={isFollowersOpen}
            onOpenChange={setIsFollowersOpen}
            title="Followers"
            bodyClassName={styles.followModalBody}
            trigger={
              <Button className={styles.statButton}>
                <strong className={styles.count}>
                  {user._count.incomingFollows}
                </strong>
                <span className={styles.statButtonLabel}>followers</span>
              </Button>
            }
          >
            {isFollowersOpen && <Followers userId={user.id} />}
          </Modal>
        </li>
        <li className={`${styles.statItem} flex-row`}>
          <Modal
            open={isFollowingOpen}
            onOpenChange={setIsFollowingOpen}
            title="Following"
            bodyClassName={styles.followModalBody}
            trigger={
              <Button className={styles.statButton}>
                <strong className={styles.count}>
                  {user._count.outgoingFollows}
                </strong>
                <span className={styles.statButtonLabel}>following</span>
              </Button>
            }
          >
            {isFollowingOpen && <Following userId={user.id} />}
          </Modal>
        </li>
      </ul>

      {hasBio && <div className={styles.bio}>{user.profile?.bio}</div>}

      <div className={`${styles.profileActions} flex-row`}>
        {isSelf ? (
          <>
            <Modal
              open={isEditProfileOpen}
              onOpenChange={setIsEditProfileOpen}
              title="Edit profile"
              trigger={
                <Button className={styles.editButton}>Edit profile</Button>
              }
            >
              {isEditProfileOpen && (
                <EditProfile
                  userProfile={user.profile}
                  onEditProfile={onEditProfile}
                  onEditAvatar={onEditAvatar}
                  onDeleteAvatar={onDeleteAvatar}
                />
              )}
            </Modal>

            {isMobile && (
              <Button
                className={styles.logoutButton}
                onClick={handleLogout}
                aria-label="Logout"
              >
                <LogOutIcon className={styles.linkIcon} aria-hidden="true" />
                <p className={styles.linkText}>Logout</p>
              </Button>
            )}
          </>
        ) : (
          <Button
            className={
              hasPendingRequest
                ? `${styles.cancelButton}`
                : `${styles.followButton}`
            }
            onClick={handleFollow}
            isLoading={isSubmittingRequest}
          >
            {isFollowedByMe
              ? 'Unfollow'
              : hasPendingRequest
                ? 'Cancel request'
                : 'Follow'}
          </Button>
        )}
      </div>
    </div>
  );
}
