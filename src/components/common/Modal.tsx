
import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  variant?: 'default' | 'dark';
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  variant = 'default',
  children,
}: ModalProps) {
  const isDark = variant === 'dark';

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`
          ${maxWidthClass} w-full max-h-[90vh] overflow-hidden
          rounded-xl border shadow-2xl
          ${
            isDark
              ? 'border-[#39332e] bg-[#100f0e] text-[#f5eee7]'
              : 'border-[#CBD5E1] bg-white text-[#0F172A] dark:border-[#292E38] dark:bg-[#171A21] dark:text-[#E5E7EB]'
          }
        `}
      >
        {/* Header */}
        <div
          className={`
            flex items-start justify-between gap-4
            border-b px-5 py-4
            ${
              isDark
                ? 'border-[#39332e] bg-[#100f0e]'
                : 'border-[#CBD5E1] dark:border-[#292E38]'
            }
          `}
        >
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight">
              {title}
            </h2>

            {subtitle && (
              <p
                className={`mt-1 text-xs ${
                  isDark
                    ? 'text-[#a99b8e]'
                    : 'text-[#475569] dark:text-[#9299A7]'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`
              shrink-0 rounded-md p-1.5 transition-colors
              focus-visible:outline-2 focus-visible:outline-offset-2
              ${
                isDark
                  ? 'text-[#a99b8e] hover:bg-[#28221d] hover:text-white focus-visible:outline-[#bd9873]'
                  : 'text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A] focus-visible:outline-[#4F8CFF] dark:text-[#9299A7] dark:hover:bg-[#222631] dark:hover:text-[#E5E7EB]'
              }
            `}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div
          className={`
            max-h-[calc(90vh-76px)] overflow-y-auto p-5
            ${
              isDark
                ? 'bg-[#100f0e] [color-scheme:dark]'
                : ''
            }
          `}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
