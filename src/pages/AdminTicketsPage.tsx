import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { useTranslation } from '../hooks/useTranslation';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { ROUTES } from '../config/routes';
import { useNavigation } from '../contexts/NavigationContext';
import MobileExpandableFields from '../components/admin/MobileExpandableFields';
import SatrapDialog from '../components/admin/SatrapDialog';
import adminApi from '../services/adminApi';
import { TicketGroup } from '../types/admin';

const AdminTicketsPage: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { navigate } = useNavigation();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groups, setGroups] = useState<TicketGroup[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<TicketGroup | null>(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [expandedTicketIds, setExpandedTicketIds] = useState<Set<string>>(
    () => new Set()
  );
  const replyOnceRef = useRef(false);

  const onceRef = useRef(false);

  const fetchOnce = async () => {
    if (onceRef.current) return;
    onceRef.current = true;
    setLoading(true);
    setError(null);
    try {
      const resp = await adminApi.listTickets({ page: 1, page_size: 50 });
      if (resp.success && resp.data) {
        const nextGroups = resp.data.groups || [];
        setGroups(nextGroups);
        const nextIds = new Set(nextGroups.map(group => group.correlation_id));
        setExpandedTicketIds(current => {
          const next = new Set([...current].filter(id => nextIds.has(id)));
          return next.size === current.size ? current : next;
        });
      } else {
        setError(resp.message || 'Failed to load tickets');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOnce();
  }, []);

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='bg-white shadow-sm border-b border-gray-200'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex min-h-16 flex-wrap items-center justify-between gap-3 py-2 sm:flex-nowrap'>
            <h1 className='min-w-0 break-words text-xl font-semibold text-gray-900'>
              {t('adminTickets.title') || 'Admin Tickets'}
            </h1>
            <button
              type='button'
              className='min-h-11 rounded bg-gray-200 px-3 py-2 text-gray-800 hover:bg-gray-300 sm:shrink-0 sm:min-h-0'
              onClick={() => navigate(ROUTES.ADMIN_SARDIS.path)}
            >
              {t('adminCommon.backToSardis') || 'Back to Sardis'}
            </button>
          </div>
        </div>
      </div>

      <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <Card>
          <div className='space-y-4'>
            {error && <div className='text-sm text-red-600'>{error}</div>}
            {loading ? (
              <div className='text-sm text-gray-600'>
                {t('common.loading') || 'Loading...'}
              </div>
            ) : (
              <>
                <div className='hidden overflow-x-auto lg:block'>
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          #
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Customer
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Title
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Content
                        </th>
                        <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Created At
                        </th>
                        <th className='px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className='bg-white divide-y divide-gray-200'>
                      {groups.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className='px-4 py-6 text-center text-gray-500'
                          >
                            No records
                          </td>
                        </tr>
                      ) : (
                        groups.map((g, idx) => {
                          const last = (g.items || [])[0];
                          const customer =
                            [
                              last?.customer_first_name,
                              last?.customer_last_name,
                            ]
                              .filter(Boolean)
                              .join(' ') ||
                            last?.company_name ||
                            last?.phone_number ||
                            '-';
                          return (
                            <tr
                              key={g.correlation_id}
                              className='hover:bg-gray-50'
                            >
                              <td className='px-4 py-3 whitespace-nowrap text-sm text-gray-900'>
                                {idx + 1}
                              </td>
                              <td
                                className='px-4 py-3 whitespace-nowrap text-sm text-gray-900 max-w-[220px] truncate'
                                title={customer}
                              >
                                {customer}
                              </td>
                              <td
                                className='px-4 py-3 whitespace-nowrap text-sm text-gray-900 max-w-[220px] truncate'
                                title={last?.title || ''}
                              >
                                {last?.title || '-'}
                              </td>
                              <td
                                className='px-4 py-3 text-sm text-gray-500 max-w-[280px] truncate'
                                title={last?.content || ''}
                              >
                                {last?.content || '-'}
                              </td>
                              <td className='px-4 py-3 whitespace-nowrap text-sm text-gray-900'>
                                {last?.created_at
                                  ? new Date(last.created_at).toLocaleString()
                                  : '-'}
                              </td>
                              <td className='px-4 py-3 whitespace-nowrap text-sm text-center'>
                                <Button
                                  variant='outline'
                                  onClick={() => {
                                    setSelectedGroup(g);
                                    setDetailsOpen(true);
                                  }}
                                >
                                  {t('common.details') || 'Details'}
                                </Button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                {!loading && (
                  <div className='space-y-3 lg:hidden'>
                    {groups.length === 0 ? (
                      <div className='rounded border border-gray-200 bg-white p-4 text-center text-gray-500'>
                        No records
                      </div>
                    ) : (
                      groups.map((g, idx) => {
                        const last = (g.items || [])[0];
                        const customer =
                          [last?.customer_first_name, last?.customer_last_name]
                            .filter(Boolean)
                            .join(' ') ||
                          last?.company_name ||
                          last?.phone_number ||
                          '-';
                        const toggleExpanded = () => {
                          setExpandedTicketIds(current => {
                            const next = new Set(current);
                            if (next.has(g.correlation_id)) {
                              next.delete(g.correlation_id);
                            } else {
                              next.add(g.correlation_id);
                            }
                            return next;
                          });
                        };

                        return (
                          <article
                            key={g.correlation_id}
                            className='min-w-0 rounded border border-gray-200 bg-white p-4'
                          >
                            <div className='mb-3 flex min-w-0 items-start justify-between gap-3'>
                              <h2 className='min-w-0 break-words font-semibold text-gray-900'>
                                {customer}
                              </h2>
                              <span className='shrink-0 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600'>
                                #{idx + 1}
                              </span>
                            </div>
                            <dl className='grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-2 break-words text-sm [&_dd]:min-w-0 [&_dd]:break-words'>
                              <dt className='text-gray-500'>
                                {t('adminTickets.table.title') || 'Title'}
                              </dt>
                              <dd>{last?.title || '-'}</dd>
                              <dt className='text-gray-500'>
                                {t('adminTickets.table.createdAt') ||
                                  'Created At'}
                              </dt>
                              <dd>
                                {last?.created_at
                                  ? new Date(last.created_at).toLocaleString()
                                  : '-'}
                              </dd>
                            </dl>
                            <MobileExpandableFields
                              id={`ticket-fields-${g.correlation_id}`}
                              expanded={expandedTicketIds.has(g.correlation_id)}
                              onToggle={toggleExpanded}
                              showMoreLabel={
                                t('common.showMore') || 'Show more'
                              }
                              showLessLabel={
                                t('common.showLess') || 'Show less'
                              }
                            >
                              <div className='space-y-3 break-words text-sm'>
                                <h3 className='font-medium text-gray-700'>
                                  {t('adminTickets.table.content') || 'Content'}
                                </h3>
                                <p className='whitespace-pre-wrap break-words text-gray-600'>
                                  {last?.content || '-'}
                                </p>
                                <p className='text-gray-500'>
                                  {t('adminTickets.table.row') || 'Row'}:{' '}
                                  {idx + 1}
                                </p>
                              </div>
                            </MobileExpandableFields>
                            <div className='mt-3'>
                              <Button
                                variant='outline'
                                className='min-h-11 w-full sm:w-auto'
                                onClick={() => {
                                  setSelectedGroup(g);
                                  setDetailsOpen(true);
                                }}
                              >
                                {t('common.details') || 'Details'}
                              </Button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </div>

      <SatrapDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={t('common.details') || 'Details'}
        closeLabel={t('common.close') || 'Close'}
        desktopMaxWidthClassName='sm:max-w-md'
        desktopHeaderTone='plain'
      >
        <div className='space-y-3'>
          {selectedGroup ? (
            selectedGroup.items.map(it => (
              <div key={it.id} className='min-w-0 rounded-md border p-3'>
                <div className='flex flex-wrap items-start justify-between gap-2'>
                  <div className='min-w-0 break-words text-sm text-gray-500'>
                    {new Date(it.created_at).toLocaleString()}
                  </div>
                  {it.replied_by_admin && (
                    <span className='inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800'>
                      {language === 'fa' ? 'پاسخ ادمین' : 'Admin Reply'}
                    </span>
                  )}
                </div>
                <div className='mt-2 break-words font-medium text-gray-900'>
                  {it.title || '-'}
                </div>
                <div className='mt-1 whitespace-pre-wrap break-words text-gray-700'>
                  {it.content || '-'}
                </div>
              </div>
            ))
          ) : (
            <div className='text-sm text-gray-500'>
              {t('adminTickets.table.noRecords') || 'No records'}
            </div>
          )}
          <div className='flex justify-end'>
            <Button
              className='min-h-11 sm:min-h-0'
              onClick={() => {
                setReplyOpen(true);
                setReplyError(null);
                setReplyContent('');
                setReplyFile(null);
              }}
              variant='primary'
            >
              {t('common.reply') || 'Reply'}
            </Button>
          </div>
          <div className='sticky bottom-0 -mx-4 mt-4 flex flex-wrap justify-end gap-2 border-t border-gray-100 bg-white px-4 py-4 sm:-mx-6 sm:px-6'>
            <Button
              variant='outline'
              className='min-h-11 sm:min-h-0'
              onClick={() => setDetailsOpen(false)}
            >
              {t('common.cancel') || 'Cancel'}
            </Button>
            <Button
              variant='primary'
              className='min-h-11 sm:min-h-0'
              onClick={() => setDetailsOpen(false)}
            >
              {t('common.close') || 'Close'}
            </Button>
          </div>
        </div>
      </SatrapDialog>

      <SatrapDialog
        open={replyOpen}
        onClose={() => setReplyOpen(false)}
        title={t('common.reply') || 'Reply'}
        closeLabel={t('common.close') || 'Close'}
        desktopMaxWidthClassName='sm:max-w-md'
        desktopHeaderTone='plain'
        closeDisabled={replySubmitting}
      >
        <div className='space-y-3'>
          {replyError && (
            <div className='text-sm text-red-600'>{replyError}</div>
          )}
          <div>
            <label
              htmlFor='adminReplyContent'
              className='block text-sm font-medium text-gray-700'
            >
              {t('dashboard.supportModal.contentLabel') || 'Content'}
            </label>
            <textarea
              id='adminReplyContent'
              rows={4}
              value={replyContent}
              onChange={e => setReplyContent(e.target.value)}
              className='mt-1 min-h-28 w-full rounded-md border border-gray-300 px-3 py-2 text-base focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500'
            />
          </div>
          <div>
            <label
              htmlFor='adminReplyFile'
              className='block text-sm font-medium text-gray-700'
            >
              {t('dashboard.supportModal.fileLabel') || 'Attachment (optional)'}
            </label>
            <input
              id='adminReplyFile'
              type='file'
              className='mt-1 min-h-11 max-w-full text-base sm:min-h-0 sm:text-sm'
              onChange={e =>
                setReplyFile(
                  e.target.files && e.target.files[0] ? e.target.files[0] : null
                )
              }
            />
          </div>
        </div>
        <div className='sticky bottom-0 -mx-4 mt-6 flex flex-wrap justify-end gap-2 border-t border-gray-100 bg-white px-4 py-4 sm:-mx-6 sm:px-6'>
          <Button
            variant='outline'
            className='min-h-11 sm:min-h-0'
            disabled={replySubmitting}
            onClick={() => setReplyOpen(false)}
          >
            {t('common.cancel')}
          </Button>
          <Button
            variant='danger'
            className='min-h-11 sm:min-h-0'
            disabled={replySubmitting}
            onClick={async () => {
              if (replyOnceRef.current || replySubmitting) return;
              replyOnceRef.current = true;
              setReplySubmitting(true);
              setReplyError(null);
              try {
                const ticketId = selectedGroup?.items?.[0]?.id;
                if (!ticketId) throw new Error('Ticket id not found');
                const resp = await adminApi.createTicketReply({
                  ticket_id: ticketId,
                  content: replyContent,
                  file: replyFile || undefined,
                });
                if (resp.success) {
                  setReplyOpen(false);
                  setReplyContent('');
                  setReplyFile(null);
                  // Optionally refresh list later
                } else {
                  setReplyError(resp.message || 'Failed to send reply');
                }
              } catch (e) {
                setReplyError(e instanceof Error ? e.message : 'Network error');
              } finally {
                setReplySubmitting(false);
                replyOnceRef.current = false;
              }
            }}
          >
            {replySubmitting
              ? t('common.loading') || 'Loading...'
              : t('common.submit') || 'Submit'}
          </Button>
        </div>
      </SatrapDialog>
    </div>
  );
};

export default AdminTicketsPage;
