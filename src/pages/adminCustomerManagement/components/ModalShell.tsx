import React from 'react';
import SatrapDialog from '../../../components/admin/SatrapDialog';

interface ModalShellProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClassName?: string;
  closeLabel: string;
}

const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  title,
  onClose,
  children,
  maxWidthClassName = 'sm:max-w-5xl',
  closeLabel,
}) => {
  return (
    <SatrapDialog
      open={isOpen}
      title={title}
      closeLabel={closeLabel}
      onClose={onClose}
      presentation='full-screen'
      desktopMaxWidthClassName={maxWidthClassName}
    >
      {children}
    </SatrapDialog>
  );
};

export default ModalShell;
