import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getCachedMediaUrl, resolvePortfolioImageUrl } from '../../services/storageService';

interface PortfolioImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  onError?: () => void;
}

export function PortfolioImage({
  src,
  alt,
  className = '',
  fallback = null,
  onError,
}: PortfolioImageProps) {
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const [resolvedUrl, setResolvedUrl] = useState<string>(() => {
    if (!src) return '';
    return src.startsWith('firestore-media://') ? getCachedMediaUrl(src) : src;
  });
  const [failed, setFailed] = useState(false);
  const [loadingMedia, setLoadingMedia] = useState(() =>
    Boolean(src && src.startsWith('firestore-media://') && !getCachedMediaUrl(src)),
  );

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (!src) {
      setResolvedUrl('');
      setLoadingMedia(false);
      return;
    }

    if (!src.startsWith('firestore-media://')) {
      setResolvedUrl(src);
      setLoadingMedia(false);
      return;
    }

    const cached = getCachedMediaUrl(src);
    if (cached) {
      setResolvedUrl(cached);
      setLoadingMedia(false);
      return;
    }

    setLoadingMedia(true);
    void resolvePortfolioImageUrl(src).then((url) => {
      if (!active) return;
      if (url) {
        setResolvedUrl(url);
      } else {
        setFailed(true);
        if (onErrorRef.current) onErrorRef.current();
      }
      setLoadingMedia(false);
    });

    return () => {
      active = false;
    };
  }, [src]);

  if (!src || failed) {
    return <>{fallback}</>;
  }

  if (loadingMedia && !resolvedUrl) {
    return <div className="h-full w-full animate-pulse bg-slate-800/80" />;
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        setFailed(true);
        if (onErrorRef.current) onErrorRef.current();
      }}
      className={className}
    />
  );
}
