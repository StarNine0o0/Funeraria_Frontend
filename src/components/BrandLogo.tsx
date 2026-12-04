interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export const BrandLogo = ({
  className = 'h-10 w-auto',
  alt = 'Emblema Oficial Funeraria R.A',
}: BrandLogoProps) => {
  return (
    <img
      src="/logo-ra.svg"
      alt={alt}
      draggable={false}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
};