interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className = '' }: SkeletonProps) => {
  return (
    <div
      className={`animate-pulse rounded-md bg-[var(--skeleton-bg)] ${className}`}
    />
  );
};