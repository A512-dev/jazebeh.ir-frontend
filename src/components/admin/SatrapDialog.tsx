import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export type SatrapDialogPresentation = 'full-screen' | 'sheet';

interface SatrapDialogProps {
  open: boolean;
  title: string;
  closeLabel: string;
  presentation?: SatrapDialogPresentation;
  desktopMaxWidthClassName?: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Native modal behavior supplies focus containment, focus restoration and scroll locking. */
const SatrapDialog: React.FC<SatrapDialogProps> = ({
  open,
  title,
  closeLabel,
  presentation = 'full-screen',
  desktopMaxWidthClassName = 'sm:max-w-3xl',
  onClose,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const layoutClass =
    presentation === 'sheet'
      ? 'fixed inset-x-0 bottom-0 top-auto max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] w-full rounded-t-2xl sm:inset-0 sm:m-auto sm:max-h-[75vh] sm:w-[calc(100vw-2rem)] sm:max-w-xl sm:rounded-2xl'
      : `fixed inset-0 h-dvh max-h-dvh w-screen rounded-none sm:m-auto sm:h-fit sm:max-h-none sm:w-[calc(100vw-2rem)] ${desktopMaxWidthClassName} sm:rounded-2xl sm:border sm:border-gray-100 sm:shadow-2xl`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      hidden={!open}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={
        open
          ? `m-0 flex max-w-none flex-col overflow-hidden border-0 bg-white p-0 text-gray-900 shadow-xl backdrop:bg-black/50 ${layoutClass}`
          : ''
      }
    >
      <header className='flex shrink-0 items-center justify-between gap-4 border-b border-gray-200 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:border-gray-100 sm:bg-gray-50 sm:px-6 sm:py-4 sm:pt-4'>
        <h2 id={titleId} className='min-w-0 break-words text-lg font-semibold'>
          {title}
        </h2>
        <button
          type='button'
          onClick={onClose}
          aria-label={closeLabel}
          className='inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-auto sm:w-auto sm:rounded-none sm:text-gray-400 sm:hover:bg-transparent sm:hover:text-gray-600'
        >
          <X aria-hidden='true' className='h-5 w-5' />
        </button>
      </header>
      <div
        className={`min-h-0 flex-1 overflow-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 ${presentation === 'full-screen' ? 'sm:max-h-[75vh] sm:flex-none' : ''}`}
      >
        {children}
      </div>
    </dialog>
  );
};

export default SatrapDialog;
