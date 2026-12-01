import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface MobileExpandableFieldsProps {
  id: string;
  expanded: boolean;
  onToggle: () => void;
  showMoreLabel: string;
  showLessLabel: string;
  children: React.ReactNode;
}

/** Mobile-only disclosure for fields omitted from a stacked admin record. */
const MobileExpandableFields: React.FC<MobileExpandableFieldsProps> = ({
  id,
  expanded,
  onToggle,
  showMoreLabel,
  showLessLabel,
  children,
}) => (
  <div className='lg:hidden'>
    <button
      type='button'
      onClick={onToggle}
      className='inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-medium text-primary-700 hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'
      aria-expanded={expanded}
      aria-controls={id}
    >
      <span>{expanded ? showLessLabel : showMoreLabel}</span>
      {expanded ? (
        <ChevronUp aria-hidden='true' className='h-4 w-4' />
      ) : (
        <ChevronDown aria-hidden='true' className='h-4 w-4' />
      )}
    </button>
    <div id={id} hidden={!expanded} className='mt-3 min-w-0 space-y-3'>
      {children}
    </div>
  </div>
);

export default MobileExpandableFields;
