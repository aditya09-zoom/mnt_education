'use client';

import { useStudentPortal } from '@/components/student/StudentPortalProvider';
import { LoadingButton } from '@/components/LoadingButton';

interface WishlistButtonProps {
  collegeId: string;
  collegeName: string;
  variant?: 'icon' | 'pill';
  className?: string;
}

export function WishlistButton({
  collegeId,
  collegeName,
  variant = 'icon',
  className = '',
}: WishlistButtonProps) {
  const { wishlistIds, wishlistBusyIds, toggleWishlist } = useStudentPortal();
  const isSaved = wishlistIds.includes(collegeId);
  const isBusy = Boolean(wishlistBusyIds[collegeId]);

  if (variant === 'pill') {
    return (
      <LoadingButton
        type="button"
        variant={isSaved ? 'gold' : 'secondary'}
        size="md"
        rounded="full"
        isLoading={isBusy}
        loadingText={isSaved ? 'Removing...' : 'Saving...'}
        onClick={() => void toggleWishlist(collegeId, collegeName)}
        aria-pressed={isSaved}
        aria-label={
          isSaved
            ? `Remove ${collegeName} from Wishlist`
            : `Save ${collegeName} to Wishlist`
        }
        className={className}
      >
        <HeartIcon filled={isSaved} />
        <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
      </LoadingButton>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void toggleWishlist(collegeId, collegeName);
      }}
      disabled={isBusy}
      aria-pressed={isSaved}
      aria-label={
        isSaved
          ? `Remove ${collegeName} from Wishlist`
          : `Save ${collegeName} to Wishlist`
      }
      title={isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
      className={`group/wish inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mmt-green disabled:cursor-wait ${
        isSaved
          ? 'border-mmt-gold/60 bg-mmt-tint text-mmt-green shadow-sm'
          : 'border-slate-200 bg-white text-slate-500 hover:border-mmt-gold/60 hover:bg-mmt-tint/50 hover:text-mmt-green'
      } ${className}`}
    >
      {isBusy ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-mmt-green border-t-transparent motion-reduce:animate-none"
        />
      ) : (
        <span
          className={`transition-transform duration-200 motion-reduce:transition-none ${
            isSaved ? 'scale-110 text-rose-600' : 'group-hover/wish:scale-105'
          }`}
        >
          <HeartIcon filled={isSaved} />
        </span>
      )}
    </button>
  );
}

interface CompareToggleButtonProps {
  collegeId: string;
  collegeName: string;
  variant?: 'card' | 'detail';
  className?: string;
}

export function CompareToggleButton({
  collegeId,
  collegeName,
  variant = 'card',
  className = '',
}: CompareToggleButtonProps) {
  const { compareIds, compareBusyIds, toggleCompare } = useStudentPortal();
  const isCompared = compareIds.includes(collegeId);
  const isBusy = Boolean(compareBusyIds[collegeId]);

  if (variant === 'detail') {
    return (
      <LoadingButton
        type="button"
        variant={isCompared ? 'primary' : 'secondary'}
        size="md"
        rounded="full"
        isLoading={isBusy}
        loadingText={isCompared ? 'Updating...' : 'Adding...'}
        onClick={() => void toggleCompare(collegeId, collegeName)}
        aria-pressed={isCompared}
        className={className}
      >
        <CompareIcon />
        <span>{isCompared ? 'Added to Compare' : 'Add to Compare'}</span>
      </LoadingButton>
    );
  }

  return (
    <LoadingButton
      type="button"
      variant={isCompared ? 'gold' : 'secondary'}
      size="sm"
      rounded="full"
      isLoading={isBusy}
      loadingText="..."
      onClick={() => void toggleCompare(collegeId, collegeName)}
      aria-pressed={isCompared}
      aria-label={
        isCompared
          ? `Remove ${collegeName} from comparison`
          : `Add ${collegeName} to comparison`
      }
      className={`px-3.5 text-xs ${className}`}
    >
      <CompareIcon />
      <span>{isCompared ? 'In Compare' : 'Compare'}</span>
    </LoadingButton>
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function CompareIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 3h5v5" />
      <path d="M4 20 21 3" />
      <path d="M21 16v5h-5" />
      <path d="M15 15 21 21" />
      <path d="M4 4l5 5" />
    </svg>
  );
}
