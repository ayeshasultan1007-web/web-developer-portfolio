import {
  CheckCircle2,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { formatErrorMessage } from '../../firebase/errorHandler';
import { deleteStorageFile, uploadPortfolioImage } from '../../services/storageService';
import { isSafeHttpUrl, validateImageFile } from '../../utils/validation';
import { PortfolioImage } from '../common/PortfolioImage';

export interface ImageUploaderHandle {
  ensureUploaded: () => Promise<{ url: string; path: string }>;
}

interface ImageUploaderProps {
  label: string;
  imageUrl: string;
  imagePath: string;
  folder: 'projects' | 'profile';
  entityId: string;
  onChange: (next: { url: string; path: string }) => void;
  aspectClass?: string;
  helperText?: string;
  uploadButtonLabel?: string;
  browseButtonLabel?: string;
}

export const ImageUploader = forwardRef<ImageUploaderHandle, ImageUploaderProps>(
  function ImageUploader(
    {
      label,
      imageUrl,
      imagePath,
      folder,
      entityId,
      onChange,
      aspectClass = 'aspect-[16/10]',
      helperText = 'Supports PNG, JPG, JPEG, and WebP up to 10 MB.',
      uploadButtonLabel = 'Upload Project Screenshot',
      browseButtonLabel = 'Browse from Computer',
    },
    ref,
  ) {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const activeUploadRef = useRef<Promise<{ url: string; path: string }> | null>(null);
    const sessionUploadedPathsRef = useRef<Set<string>>(new Set());

    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [localPreviewUrl, setLocalPreviewUrl] = useState<string>('');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showUrlMode, setShowUrlMode] = useState(false);
    const [urlInput, setUrlInput] = useState('');

    useEffect(() => {
      return () => {
        if (localPreviewUrl) {
          URL.revokeObjectURL(localPreviewUrl);
        }
      };
    }, [localPreviewUrl]);

    const performUpload = (fileToUpload: File): Promise<{ url: string; path: string }> => {
      if (activeUploadRef.current) {
        return activeUploadRef.current;
      }

      const task = (async () => {
        setError(null);
        setStatusMessage('Uploading screenshot...');
        setUploading(true);
        setProgress(10);

        try {
          const oldPath = imagePath;
          const result = await uploadPortfolioImage(fileToUpload, folder, entityId, setProgress);
          sessionUploadedPathsRef.current.add(result.path);
          if (oldPath && oldPath !== result.path && sessionUploadedPathsRef.current.has(oldPath)) {
            await deleteStorageFile(oldPath);
            sessionUploadedPathsRef.current.delete(oldPath);
          }
          onChange({ url: result.url, path: result.path });
          setPendingFile(null);
          if (localPreviewUrl) {
            URL.revokeObjectURL(localPreviewUrl);
            setLocalPreviewUrl('');
          }
          setStatusMessage(
            result.backend === 'firebase-storage'
              ? 'Screenshot uploaded to Firebase Storage — ready to save'
              : 'Screenshot uploaded & stored permanently — ready to save',
          );
          return { url: result.url, path: result.path };
        } catch (err) {
          const msg = formatErrorMessage(err, 'Failed to upload image. Please try again.');
          setError(msg);
          setStatusMessage(null);
          throw new Error(msg);
        } finally {
          activeUploadRef.current = null;
          setUploading(false);
          setProgress(0);
          if (inputRef.current) {
            inputRef.current.value = '';
          }
        }
      })();

      activeUploadRef.current = task;
      return task;
    };

    useImperativeHandle(
      ref,
      () => ({
        async ensureUploaded() {
          if (activeUploadRef.current) {
            return activeUploadRef.current;
          }
          if (pendingFile) {
            return performUpload(pendingFile);
          }
          return { url: imageUrl, path: imagePath };
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [pendingFile, imageUrl, imagePath, folder, entityId],
    );

    const handleFileSelected = (file: File) => {
      setError(null);
      const validationErr = validateImageFile(file);
      if (validationErr) {
        setError(validationErr);
        return;
      }
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
      const preview = URL.createObjectURL(file);
      setPendingFile(file);
      setLocalPreviewUrl(preview);
      setStatusMessage(`Selected "${file.name}" — uploading screenshot...`);
      void performUpload(file).catch(() => {
        // Error banner and Retry button are shown in component state
      });
    };

    const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFileSelected(file);
      }
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (uploading) return;
      const file = e.dataTransfer.files?.[0];
      if (file) {
        handleFileSelected(file);
      }
    };

    const openFilePicker = () => {
      if (uploading) return;
      inputRef.current?.click();
    };

    const handleRetryUpload = () => {
      if (uploading) return;
      if (pendingFile) {
        void performUpload(pendingFile).catch(() => {
          // Error banner is shown in state
        });
      } else {
        openFilePicker();
      }
    };

    const handleRemove = async () => {
      if (uploading) return;
      setError(null);
      setStatusMessage(null);
      if (pendingFile) {
        setPendingFile(null);
        if (localPreviewUrl) {
          URL.revokeObjectURL(localPreviewUrl);
          setLocalPreviewUrl('');
        }
        if (inputRef.current) inputRef.current.value = '';
        return;
      }
      if (imagePath && sessionUploadedPathsRef.current.has(imagePath)) {
        await deleteStorageFile(imagePath);
        sessionUploadedPathsRef.current.delete(imagePath);
      }
      onChange({ url: '', path: '' });
    };

    const handleApplyUrl = () => {
      setError(null);
      const trimmed = urlInput.trim();
      if (!trimmed) return;
      if (!isSafeHttpUrl(trimmed)) {
        setError('Please enter a valid http:// or https:// image URL.');
        return;
      }
      setPendingFile(null);
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
        setLocalPreviewUrl('');
      }
      onChange({ url: trimmed, path: '' });
      setUrlInput('');
      setShowUrlMode(false);
      setStatusMessage('Image URL applied — ready to save');
    };

    const displayPreviewSrc = localPreviewUrl || imageUrl;

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor={inputId} className="block text-sm font-medium text-slate-200">
            {label}
          </label>
          <button
            type="button"
            onClick={() => setShowUrlMode((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Link2 className="h-3.5 w-3.5" />
            {showUrlMode ? 'Hide URL input' : 'Or paste image URL'}
          </button>
        </div>

        {/* Real file input connected to buttons and dropzone */}
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          onChange={onFileChange}
          disabled={uploading}
          aria-label={uploadButtonLabel}
          className="sr-only"
        />

        {showUrlMode && (
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/screenshot.png"
              className="flex-1 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
            >
              Apply
            </button>
          </div>
        )}

        {/* Preview Stage OR Bordered Upload Dropzone */}
        {displayPreviewSrc ? (
          <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0B1120]">
            <div className={`relative ${aspectClass} w-full overflow-hidden bg-slate-900`}>
              {localPreviewUrl ? (
                <img
                  src={localPreviewUrl}
                  alt={`${label} preview`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <PortfolioImage
                  src={imageUrl}
                  alt={label}
                  className="h-full w-full object-cover"
                />
              )}
              {uploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-xs">
                  <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
                  <p className="mt-2 text-sm font-medium text-white tabular-nums">
                    Uploading... {progress}%
                  </p>
                  <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-blue-500 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#111827] px-4 py-3">
              <span className="text-xs text-slate-400 truncate max-w-[220px]">
                {uploading
                  ? `Uploading ${pendingFile?.name || 'image'}...`
                  : pendingFile
                    ? `Selected: ${pendingFile.name}`
                    : imagePath.startsWith('media/')
                      ? 'Uploaded & stored permanently'
                      : imagePath
                        ? 'Saved in Firebase Storage'
                        : 'External URL linked'}
              </span>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {pendingFile && !uploading && (
                  <button
                    type="button"
                    onClick={handleRetryUpload}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-300 hover:bg-blue-500/25 transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Retry Upload
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  onClick={openFilePicker}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 transition-colors disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploadButtonLabel}
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={openFilePicker}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Replace Image
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => void handleRemove()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Image
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => !uploading && openFilePicker()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                e.preventDefault();
                openFilePicker();
              }
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-slate-700 bg-[#0B1120] hover:border-blue-500/70'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
                <p className="mt-2 text-sm font-medium text-slate-200 tabular-nums">
                  Uploading... {progress}%
                </p>
                <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-blue-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700 bg-[#111827] text-blue-400">
                  {isDragging ? <ImageIcon className="h-6 w-6" /> : <Upload className="h-6 w-6" />}
                </div>
                <p className="mt-3 text-sm font-semibold text-white">{uploadButtonLabel}</p>
                <p className="mt-1 text-xs text-slate-300">
                  Click to browse or drag and drop your image here
                </p>
                <p className="mt-1 text-[11px] text-slate-400">{helperText}</p>

                <div
                  className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 transition-colors shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadButtonLabel}
                  </button>
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/60 hover:text-white transition-colors"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-blue-400" />
                    {browseButtonLabel}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {statusMessage && !error && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 leading-relaxed"
          >
            {error}
          </div>
        )}
      </div>
    );
  },
);
