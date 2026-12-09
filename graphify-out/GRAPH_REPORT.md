# Graph Report - jazebeh.ir-frontend  (2026-12-09)

## Corpus Check
- 515 files · ~267,143 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 36 file(s) not represented in the graph (top: .ttf 16, (none) 6, .css 6)

## Summary
- 2771 nodes · 8195 edges · 169 communities (123 shown, 46 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2732006e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ErrorBoundary.tsx
- useCampaign.tsx
- useAuth
- useLoginForm.ts
- services/api.ts
- admin.ts
- ReportDetailsModal.tsx
- adminLineNumbers/utils.ts
- useCampaignTestMessage.ts
- SmartTargetingExactCapacity.tsx
- ApiResponse
- bundle.ts
- board/00-index.md
- bundles/utils.ts
- SmartTargetingTestSamplingPreview.tsx
- signup/SignupPage.tsx
- ResetPasswordPage.tsx
- with
- CustomerManagementPage.tsx
- SegmentStep.tsx
- AdminPlatformSettingsPage.tsx
- WalletPage.tsx
- AdminChargeWalletSection.tsx
- with
- parameters
- CustomerManagementPage.tsx
- cpaCalculator/utils.ts
- BundlesCopy
- Marketing Platform
- ToastContainer.tsx
- reports/components/CampaignsTable.tsx
- campaignUtils.ts
- useAdminLoginFlow.ts
- scripts
- BundleTagEvaluationSection.tsx
- SmartTargetingTestSamplingPreview.test.tsx
- .requestBinary
- BundleDetailPage.tsx
- campaignCreationDraft.ts
- SmartTargetingTagsTable.tsx
- ProformaPreview.tsx
- useCampaignFilters.ts
- compilerOptions
- .autoSelectCampaignSmartTargetingTags
- dependencies
- Stepper.tsx
- wallet/translations.ts
- useAuth
- 07-satrap-campaigns-mobile.md
- package.json
- generate-forbidden-terms.mjs
- segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx
- AdminHtmlInvoiceEditor.tsx
- react
- LoginPage
- updates
- services/api.ts
- BundleActionDataSection.tsx
- getApiUrl
- adminCampaignManagement/components/CampaignDetailsModal.tsx
- package.json
- AdminCampaignManagementCopy
- ContentStep.tsx
- extends
- manifest.json
- payments.ts
- 32 — Wallet structured invoices
- Wallet charge formatting and validation
- ReportSmartTargetingTagsTable.tsx
- docs/00-index.md
- AdminCampaignsPage.tsx
- BudgetStep.tsx
- BundleLinkDetailsSection.tsx
- KPI & Success Metrics
- BundleInfoCard.tsx
- ForgotPasswordPage.tsx
- Ops Runbook — Overview
- src/index.tsx
- PlatformSettingsPage.tsx
- serviceWorker.ts
- Executive Summary
- Campaign Flow Designer
- Jazebeh Guide Chatbot — Campaign-Building Assistant
- Security & Privacy Architecture
- overrides
- Platform Module Map
- ML / AI Pipeline — Behavioral Profiling
- User Roles & Journeys
- Business Domain Expansion
- Multi-Channel Architecture
- Data Flow
- Smart Targeting execution: ambiguous finalization outcome
- iranCities.ts
- useLanguage
- forbiddenContent.ts
- Reproducing the OWASP ZAP report
- 08-satrap-mobile-progress.md
- sample.ts
- adminCampaignManagement/translations.ts
- react-app-env.d.ts
- CampaignCreationPage.tsx
- adminCustomerManagement/AdminCustomerManagementPage.tsx
- useCampaignReschedule.ts
- CreateBundlePage.tsx
- HistoryTable.tsx
- adminCampaignManagement/utils.ts
- CampaignRow.tsx
- PaymentStep.tsx
- browserslist
- AdminTransactionsSection.tsx
- invoicePayload.ts
- .request
- 03-capacity-input-lock.md
- 05-campaign-picker-pagination.md
- 06-tag-ids.md
- 01-sms-line-step-one.md
- layer3Stats.ts
- 21 — Admin invoice backend alignment plan
- HistoryModal.tsx
- platformSettings.ts
- 09-capacity-required-guidance.md
- 09-selectable-persona-placeholder.md
- 11-admin-wallet-charge-limit.md
- 12-smart-targeting-score-defaults.md
- 13-capacity-recovery-test-fixture.md
- 14-navigation-and-report-details.md
- 15-bundle-action-table-alignment.md
- 16-campaign-bundle-title.md
- 17-settings-service-table-position.md
- CreateDiscountModal.tsx
- PlatformSettingsForm.tsx
- hooks/useBundles.ts
- Button.tsx
- 40 — Remove public pro forma invoice images (Step 4)
- 20 — Admin HTML invoice editor, Milestone 1
- Admin HTML invoice lifecycle
- 36 — Customer invoice PDF download (Step 1)
- 38 — Customer structured invoice PDF download (Step 2)
- 39 — Admin invoice private images (Step 3)
- 41 — Invoice download verification (Step 5)
- 22 — Typed admin transaction invoice API
- 39-admin-transaction-after-tax-amount.md
- 27 — Admin invoice seller defaults
- 28 — Wallet proforma service pricing
- 37. Remove the deposit receipt reason column
- engines
- repository
- 10-exact-capacity-resilience.md
- 18-support-ticket-table-alignment.md
- 19-wallet-proforma-template.md
- 24-proforma-csp-style-hash.md
- 25-wallet-proforma-dialog.md
- 26-admin-transaction-invoice-list-and-file-removal.md
- 29-admin-invoice-calculated-line-total.md
- 30-invoice-rial-display.md
- 31-invoice-pdf-template.md
- 33-invoice-standalone-amount-visibility.md
- 34-invoice-preview-alignment.md
- 35-standalone-invoice-currency-format.md
- 42-admin-invoice-print-images.md
- dev-merge-amir-origin.md

## God Nodes (most connected - your core abstractions)
1. `react` - 290 edges
2. `ApiService` - 165 edges
3. `useLanguage()` - 145 edges
4. `Button()` - 86 edges
5. `useAuth()` - 85 edges
6. `useToast()` - 85 edges
7. `apiService` - 78 edges
8. `lucide-react` - 73 edges
9. `ApiResponse` - 66 edges
10. `AdminApiService` - 64 edges

## Surprising Connections (you probably didn't know these)
- `Completed` --references--> `useWalletHistory()`  [INFERRED]
  docs/changes/32-wallet-structured-invoices.md → src/pages/wallet/hooks/useWalletHistory.ts
- `Completed` --references--> `openInvoiceDocument()`  [INFERRED]
  docs/changes/32-wallet-structured-invoices.md → src/utils/invoiceDocument/openInvoiceDocument.ts
- `Completed` --references--> `ApiResponse`  [INFERRED]
  docs/changes/32-wallet-structured-invoices.md → src/services/api.ts
- `Completed` --references--> `TransactionHistoryItem`  [INFERRED]
  docs/changes/32-wallet-structured-invoices.md → src/types/payments.ts
- `Completed` --references--> `TransactionInvoice`  [INFERRED]
  docs/changes/32-wallet-structured-invoices.md → src/types/payments.ts

## Import Cycles
- 2-file cycle: `src/App.tsx -> src/index.tsx -> src/App.tsx`

## Communities (169 total, 46 thin omitted)

### Community 0 - "ErrorBoundary.tsx"
Cohesion: 0.25
Nodes (4): ErrorBoundary, ErrorBoundaryContent(), Props, State

### Community 1 - "useCampaign.tsx"
Cohesion: 0.15
Nodes (22): registerCampaignClearFunction(), CampaignContext, CampaignContextType, CampaignProvider(), CampaignProviderProps, createDefaultCampaignData(), getStoredCampaignData(), invalidateDerivedCampaignState() (+14 more)

### Community 2 - "useAuth"
Cohesion: 0.13
Nodes (30): useCostCalculation(), useAuth(), useToast(), useBundleTagEvaluation(), BulkClickReportActionBar(), BulkClickReportActionBarProps, BulkHideActionBar(), BulkHideActionBarProps (+22 more)

### Community 3 - "useLoginForm.ts"
Cohesion: 0.06
Nodes (52): EnvironmentBanner(), BUNDLE_TAG_SCORES_FEATURE_FLAG_KEY, config, EnvironmentConfig, getEnvironmentConfig(), getProductionConfig(), isDevelopment(), isProduction() (+44 more)

### Community 4 - "services/api.ts"
Cohesion: 0.06
Nodes (33): ActiveLineNumberItem, AudienceSpecLevel2, CalculateCampaignCapacityRequest, CalculateCampaignCapacityResponse, CalculateCampaignCostRequest, CalculateCampaignCostResponse, CalculateCampaignCostV2Request, CampaignPhase (+25 more)

### Community 5 - "admin.ts"
Cohesion: 0.07
Nodes (53): AdminMutationResponse, openHtmlInvoice(), waitForLookups(), AdminMultimediaResponse, ticketGroup, adminApiService, AdminBinaryResponse, AdminInvoiceImageAsset (+45 more)

### Community 6 - "ReportDetailsModal.tsx"
Cohesion: 0.15
Nodes (28): CampaignsTableProps, FALLBACK_VALUE, formatDisplayValue(), formatNumberValue(), formatPercentValue(), getBundleCategoryValue(), getBundleJobValue(), getCampaignCostValue() (+20 more)

### Community 7 - "adminLineNumbers/utils.ts"
Cohesion: 0.10
Nodes (39): adminLineNumbersApi, createUnauthorizedResponse(), createUnexpectedErrorResponse(), withAdminAccessToken(), CreateLineNumberModal(), CreateLineNumberModalProps, values, LineNumbersReportTable() (+31 more)

### Community 8 - "useCampaignTestMessage.ts"
Cohesion: 0.18
Nodes (14): getTestMessageChecks(), getTestMessageValidationErrorCode(), TestMessageChecks, TestMessageValidationErrorCode, getValidationMessage(), isValidLocalTargetPhoneNumber(), useCampaignTestMessage(), handleCampaignFlowError() (+6 more)

### Community 9 - "SmartTargetingExactCapacity.tsx"
Cohesion: 0.11
Nodes (38): CalculationBaseline, CalculationUpdateSource, EMPTY_CALCULATION_CODES, ExactCapacityCopy, NON_RETRYABLE_POLL_ERRORS, SmartTargetingExactCapacity(), SmartTargetingExactCapacityProps, SCORE_CLASSES (+30 more)

### Community 11 - "bundle.ts"
Cohesion: 0.13
Nodes (25): bundlesApi, BundleInfoSectionProps, BundleTestCustomerSectionProps, useBundleForm(), UseBundleFormOptions, useCreateBundleForm(), UseCreateBundleFormOptions, useUpdateBundleForm() (+17 more)

### Community 12 - "board/00-index.md"
Cohesion: 0.04
Nodes (37): Documents, Jazebeh — Board & Investor Package, How Jazebeh Earns Revenue, How Value is Created, Our Answer, The Problem, Value Proposition, Who Benefits (+29 more)

### Community 13 - "bundles/utils.ts"
Cohesion: 0.25
Nodes (18): BundlePerformanceSection(), BundlesPagination(), BundlesTable(), renderTruncatedText(), truncateText(), TRUNCATION_LENGTHS, formatBundleNumber(), formatBundleRate() (+10 more)

### Community 14 - "SmartTargetingTestSamplingPreview.tsx"
Cohesion: 0.15
Nodes (33): AMBIGUOUS_START_ERRORS, EMPTY_CALCULATION_CODES, isNotCalculatedResponse(), NON_RETRYABLE_POLL_ERRORS, SamplingJob, SmartTargetingTestSamplingPreview(), SmartTargetingTestSamplingCalculationResponse, SmartTargetingTestSamplingPreviewResponse (+25 more)

### Community 15 - "signup/SignupPage.tsx"
Cohesion: 0.09
Nodes (44): CategoryJobFields(), CategoryJobStrings, Props, getJobCategories(), jobCategoryI18n, JobCategoryLocale, JobCategoryMap, AccountTypeSelect() (+36 more)

### Community 16 - "ResetPasswordPage.tsx"
Cohesion: 0.50
Nodes (3): resetPasswordI18n, ResetPasswordLocale, ResetPasswordPageProps

### Community 17 - "with"
Cohesion: 0.07
Nodes (39): name, runs-on, steps, concurrency, cancel-in-progress, group, env, NODE_VERSION (+31 more)

### Community 18 - "CustomerManagementPage.tsx"
Cohesion: 0.38
Nodes (11): Button(), CreateDiscountModal(), FiltersBar(), HistoryModal(), ReportTable(), StatsSummary(), useAgencyCustomers(), useAgencyReport() (+3 more)

### Community 19 - "SegmentStep.tsx"
Cohesion: 0.13
Nodes (27): LevelTwoCard(), LevelTwoCardProps, result, save, useCampaignMock, hasDraftJobValue(), isAudienceTargetingMethod(), LevelStep() (+19 more)

### Community 20 - "AdminPlatformSettingsPage.tsx"
Cohesion: 0.10
Nodes (34): SatrapDialog(), SatrapDialogPresentation, SatrapDialogProps, adminPlatformSettingsApi, MetadataModal(), MetadataModalProps, PlatformSettingsTable(), PlatformSettingsTableProps (+26 more)

### Community 21 - "WalletPage.tsx"
Cohesion: 0.12
Nodes (26): BalanceSummary(), BalanceSummaryProps, ChargeForm(), ChargeFormProps, Harness(), DepositReceiptSection(), DepositReceiptSectionProps, FilePayload (+18 more)

### Community 22 - "AdminChargeWalletSection.tsx"
Cohesion: 0.13
Nodes (23): Language, adminPaymentsApi, chargeErrors, getAdminChargeError(), AdminChargeWalletSection(), createIdempotencyKey(), customer, mockShowError (+15 more)

### Community 23 - "with"
Cohesion: 0.06
Nodes (31): name, permissions, runs-on, steps, env, NPM_CONFIG_LEGACY_PEER_DEPS, REGISTRY, jobs (+23 more)

### Community 24 - "parameters"
Cohesion: 0.06
Nodes (30): includePaths, name, urls, env, contexts, parameters, vars, jobs (+22 more)

### Community 25 - "CustomerManagementPage.tsx"
Cohesion: 0.15
Nodes (17): DiscountsTable(), DiscountsTableProps, CustomerInfo, ReportItem, ReportTableProps, AgencyDiscountItem, useAgencyDiscounts(), UseAgencyDiscountsReturn (+9 more)

### Community 26 - "cpaCalculator/utils.ts"
Cohesion: 0.15
Nodes (25): CpaCalculatorModal(), CpaCalculatorProps, accentClassByType, CpaCalculatorFieldCard(), CpaCalculatorFieldCardProps, cpaCalculatorTranslations, CpaCalculatorTranslations, CpaFieldDefinition (+17 more)

### Community 27 - "BundlesCopy"
Cohesion: 0.15
Nodes (19): BundleDetailActionBarProps, BundleDetailHeaderProps, BundleEditSectionProps, BundleFormActionsProps, BundleLinkDetailsSectionProps, BundleOverviewSectionProps, BundlePerformanceSectionProps, BundleQuickAccessSectionProps (+11 more)

### Community 28 - "Marketing Platform"
Cohesion: 0.07
Nodes (29): 🚀 Available Scripts, CI/CD Pipeline, 🔧 Configuration, 🤝 Contributing, Dependency compatibility, Deployment Options, 🐳 Docker Deployment, Docker Deployment (+21 more)

### Community 29 - "ToastContainer.tsx"
Cohesion: 0.33
Nodes (8): Toast(), ToastProps, ToastType, getDefaultToastDuration(), ToastContainerProps, ToastContext, ToastItem, ToastProvider()

### Community 30 - "reports/components/CampaignsTable.tsx"
Cohesion: 0.22
Nodes (15): AuthContext, AuthContextType, AuthProvider(), Customer, CampaignsTable(), getAggregatedTotalSent(), useCancelCampaign(), clearAllDraftRecoveries() (+7 more)

### Community 31 - "campaignUtils.ts"
Cohesion: 0.17
Nodes (19): MessageTextCard(), MessageTextCardProps, ScheduleCardProps, useLinkCharacter(), getDefaultSchedule(), useScheduleTime(), calculateSMSParts(), calculateTotalCharacterCount() (+11 more)

### Community 32 - "useAdminLoginFlow.ts"
Cohesion: 0.17
Nodes (20): AdminCaptchaStep(), AdminCaptchaStepProps, AdminOtpStep(), AdminOtpStepProps, AdminLoginStep, isAdminSessionResponse(), OtpChallengeState, useAdminLoginFlow() (+12 more)

### Community 33 - "scripts"
Cohesion: 0.07
Nodes (27): scripts, analyze, build, build:production, check, deploy:production, deploy:yamata, eject (+19 more)

### Community 34 - "BundleTagEvaluationSection.tsx"
Cohesion: 0.13
Nodes (19): BundleTagEvaluationSection(), formatCodeLabel(), renderTagTitle(), statusClasses, BundleTagScoresPagination(), defaultPagination(), normalizePagination(), copy (+11 more)

### Community 35 - "SmartTargetingTestSamplingPreview.test.tsx"
Cohesion: 0.07
Nodes (25): @testing-library/jest-dom, @testing-library/react, mockUseCampaign, campaignLevelEn, campaignLevelFa, campaignLevelI18n, mockedApiService, mockedApiService (+17 more)

### Community 37 - "BundleDetailPage.tsx"
Cohesion: 0.19
Nodes (19): BundleDetailPage(), BundleDetailActionBar(), BundleDetailHeader(), BundleOverviewSection(), BundleQuickAccessSection(), BundlesFiltersBar(), BundlesFiltersBarProps, useBundleDetails() (+11 more)

### Community 38 - "campaignCreationDraft.ts"
Cohesion: 0.10
Nodes (29): PersistedCampaignContext, AudienceTargetingMethod, CAMPAIGN_CREATION_STEP_KEY, createCampaignCreationDraft(), hasLegacyDraftData(), isAudienceTargetingMethod(), LEGACY_LEVEL_SELECTION_KEY, loadCampaignCreationDraft() (+21 more)

### Community 39 - "SmartTargetingTagsTable.tsx"
Cohesion: 0.18
Nodes (19): appendUniqueRows(), areSameIdSet(), createDefaultPagination(), getCapacityValue(), normalizeCapacityFilter(), normalizeFiniteNumber(), normalizePagination(), normalizePositiveInteger() (+11 more)

### Community 40 - "ProformaPreview.tsx"
Cohesion: 0.18
Nodes (7): available(), ProformaPreview(), ProformaData, PROFORMA_SELLER_DEFAULTS, formatStandaloneAmount(), openInvoiceDocument(), originalRevokeObjectURL

### Community 41 - "useCampaignFilters.ts"
Cohesion: 0.22
Nodes (11): react-multi-date-picker, AdminCampaignFiltersBarProps, CAMPAIGN_STATUSES, DEFAULT_CAMPAIGN_STATUS_FILTER, BuildResult, CampaignFilterStatus, CampaignFilterStatusValue, CampaignStatusOption (+3 more)

### Community 42 - "compilerOptions"
Cohesion: 0.08
Nodes (24): compilerOptions, allowJs, allowSyntheticDefaultImports, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+16 more)

### Community 43 - ".autoSelectCampaignSmartTargetingTags"
Cohesion: 0.33
Nodes (3): AutoSelectSmartTargetingTagsRequest, ReplaceSmartTargetingSelectionRequest, SmartTargetingSelectionResponse

### Community 44 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, autoprefixer@^10.7.1, lucide-react@^1.84.0, postcss@^8.5.34, react@^19.3.1, react-date-object@^2.1.9, react-hook-form@^7.92.0, react-multi-date-picker@4.5.2 (+9 more)

### Community 45 - "Stepper.tsx"
Cohesion: 0.50
Nodes (3): Stepper(), StepperProps, CampaignStep

### Community 46 - "wallet/translations.ts"
Cohesion: 0.11
Nodes (26): AdminSavedInvoiceDocument(), AdminSavedInvoiceDocumentProps, formatInvoiceNumber(), formatRials(), hasAnyValue(), hasValue(), InvoiceField(), InvoiceMoney() (+18 more)

### Community 47 - "useAuth"
Cohesion: 0.10
Nodes (36): ADMIN_PROTECTED_PAGES, AuthRouter(), PageType, BaleTermsRoute(), ConfirmationModal(), ConfirmationModalProps, SessionExpiredModalProps, LoadingSpinner() (+28 more)

### Community 49 - "package.json"
Cohesion: 0.14
Nodes (8): eslint@^8.57.1, eslint-plugin-react@^7.37.5, eslint-plugin-react-hooks@^7.1.1, typescript-eslint@^8.74.0, eslint, eslint-plugin-react, eslint-plugin-react-hooks, typescript-eslint

### Community 50 - "generate-forbidden-terms.mjs"
Cohesion: 0.11
Nodes (13): entries, outputPath, projectDirectory, scriptDirectory, sourcePath, externalCss, packageMetadata, root (+5 more)

### Community 51 - "segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx"
Cohesion: 0.10
Nodes (43): AdminSegmentPriceFactorsPage(), adminSegmentPriceFactorsApi, PagePricesSection(), PagePricesSectionProps, SUPPORTED_PLATFORMS, PlatformBasePricesSection(), PlatformBasePricesSectionProps, SUPPORTED_PLATFORMS (+35 more)

### Community 52 - "AdminHtmlInvoiceEditor.tsx"
Cohesion: 0.14
Nodes (25): AdminHtmlInvoiceEditor(), AdminHtmlInvoiceEditorProps, amountText(), calculatedAmounts(), calculateQuantity(), Field(), hasInvalidAmount(), hasInvalidGrossTotal() (+17 more)

### Community 53 - "react"
Cohesion: 0.08
Nodes (32): BudgetInputCard(), BudgetInputCardProps, MessageCountCard(), MessageCountCardProps, LineNumberCard(), LineNumberCardProps, LinkInsertionCard(), LinkInsertionCardProps (+24 more)

### Community 54 - "LoginPage"
Cohesion: 0.09
Nodes (21): lucide-react, react, Props, BaleMessageCardProps, ACCEPTED_TYPES, MessageMediaCardProps, RubikaMessageCardProps, SplusMessageCardProps (+13 more)

### Community 55 - "updates"
Cohesion: 0.12
Nodes (15): dependency-type, dev-dependencies, production-dependencies, dependency-type, day, interval, time, timezone (+7 more)

### Community 56 - "services/api.ts"
Cohesion: 0.06
Nodes (35): AgencyCustomerOption, UseAgencyCustomersReturn, buildPricingDrafts(), mapPricingErrorMessage(), PricingPlatformKey, PricingRowDraft, SUPPORTED_PLATFORMS, useDashboardPricingCalculation() (+27 more)

### Community 57 - "BundleActionDataSection.tsx"
Cohesion: 0.23
Nodes (11): TagLabel(), TagLabelProps, ACTION_LEVELS, atr(), BUNDLE_ACTION_DATA_CHANGED, BundleActionDataSection(), count(), notifyBundleActionDataChanged() (+3 more)

### Community 58 - "getApiUrl"
Cohesion: 0.18
Nodes (5): getApiUrl(), AdminCaptchaVerifyRequest, AdminLoginResponse, AdminLoginVerifyOTPRequest, AdminLoginVerifyOTPResponse

### Community 59 - "adminCampaignManagement/components/CampaignDetailsModal.tsx"
Cohesion: 0.24
Nodes (13): CampaignDetailsModal(), DetailField(), DetailFieldProps, DetailSection(), DetailSectionProps, flattenStatistics(), formatNumber(), formatStatisticValue() (+5 more)

### Community 60 - "package.json"
Cohesion: 0.09
Nodes (28): author, description, devDependencies, eslint-config-prettier@^10.1.9, prettier@^3.10.1, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^7.0.1, @testing-library/react@^16.3.3 (+20 more)

### Community 61 - "AdminCampaignManagementCopy"
Cohesion: 0.34
Nodes (11): ActionModalProps, CampaignActionButtonsProps, CampaignDetailsModalProps, CampaignRowProps, CampaignsTableProps, HEADERS, RescheduleCampaignModalProps, CampaignActionType (+3 more)

### Community 62 - "ContentStep.tsx"
Cohesion: 0.14
Nodes (21): BaleMessageCard(), ContentStep(), MessageMediaCard(), PlatformSettingsCard(), PlatformSettingsCta(), PlatformSettingsCtaProps, RubikaMessageCard(), ScheduleCard() (+13 more)

### Community 63 - "extends"
Cohesion: 0.17
Nodes (11): extends, prettier, parser, plugins, version, settings, react, eslint:recommended (+3 more)

### Community 64 - "manifest.json"
Cohesion: 0.17
Nodes (11): background_color, categories, description, display, icons, lang, name, orientation (+3 more)

### Community 65 - "payments.ts"
Cohesion: 0.11
Nodes (21): AdminDepositReceiptsSectionProps, useAdminDepositReceipts(), UseAdminDepositReceiptsReturn, DEFAULT_PAGINATION, useDepositReceipts(), UseDepositReceiptsReturn, AdminAddInvoiceToTransactionRequest, AdminDeleteTransactionInvoiceResponse (+13 more)

### Community 66 - "32 — Wallet structured invoices"
Cohesion: 0.09
Nodes (21): 32 — Wallet structured invoices, Batch 1 — Customer API support, Batch 2 — Saved invoice document component, Batch 3 — Preview lifecycle and printing, Batch 4 — Action routing and stale-history recovery, Batch 5 — Integration tests and final review, Checks, Checks (+13 more)

### Community 67 - "Wallet charge formatting and validation"
Cohesion: 0.33
Nodes (5): Amount entry, Backend compatibility, Validation and translations, Verification, Wallet charge formatting and validation

### Community 68 - "ReportSmartTargetingTagsTable.tsx"
Cohesion: 0.15
Nodes (10): metrics, Props, reportCopy, campaign(), modalProps(), ListBundleTagScoresResponse, ListSmartTargetingTagsParams, ListSmartTargetingTagsResponse (+2 more)

### Community 69 - "docs/00-index.md"
Cohesion: 0.20
Nodes (6): Documents, Jazebeh Platform — Documentation Index, Behavioral Event Schema — ER Diagram, Event Types, Milestone Summary, Project Roadmap — 1404 Completed vs 1405 Planned

### Community 70 - "AdminCampaignsPage.tsx"
Cohesion: 0.19
Nodes (18): adminCampaignManagementApi, ActionModal(), CampaignsTable(), FiltersBar(), RescheduleCampaignModal(), useCampaignActions(), useCampaignFilters(), CampaignListState (+10 more)

### Community 71 - "BudgetStep.tsx"
Cohesion: 0.19
Nodes (16): BudgetSelector(), BudgetSelectorProps, BudgetStep(), budgetEn, budgetFa, budgetI18n, TestMessageSection(), useMessageCount() (+8 more)

### Community 72 - "BundleLinkDetailsSection.tsx"
Cohesion: 0.29
Nodes (10): ENCODED_UID_PLACEHOLDER, escapeRegExp(), hasUidPlaceholder(), replaceUidPlaceholder(), UID_PLACEHOLDER, useLinkUidPlaceholder(), BundleLinkDetailsSection(), getBundleShortLinkDomain() (+2 more)

### Community 73 - "KPI & Success Metrics"
Cohesion: 0.22
Nodes (9): Baseline vs Target Comparison, Business, Data Quality, KPI & Success Metrics, Metric Tracking Dashboard (planned for 1405), Model Quality, Performance, Reliability (+1 more)

### Community 74 - "BundleInfoCard.tsx"
Cohesion: 0.19
Nodes (12): BundleInfoCard(), BundleInfoCardProps, BundleOption, toOption(), useCampaignBundlePages(), PlatformOption, PlatformSelectionCard(), PlatformSelectionCardProps (+4 more)

### Community 75 - "ForgotPasswordPage.tsx"
Cohesion: 0.50
Nodes (3): forgotPasswordI18n, ForgotPasswordLocale, ForgotPasswordPageProps

### Community 76 - "Ops Runbook — Overview"
Cohesion: 0.25
Nodes (7): Backup Schedule, Component Overview, Deployment Topology, Incident Response Steps, Monitoring Checks, Ops Runbook — Overview, System Architecture

### Community 77 - "src/index.tsx"
Cohesion: 0.25
Nodes (6): react-dom@^19.3.1, @tanstack/react-query@^5.108.4, react-dom, @tanstack/react-query, queryClient, root

### Community 78 - "PlatformSettingsPage.tsx"
Cohesion: 0.12
Nodes (19): useMediaUpload(), UseMediaUploadMessages, BaleTermsPage(), BaleTermsPageProps, PlatformSelector(), PlatformSelectorProps, PlatformSettingsModal(), settingsTranslations (+11 more)

### Community 79 - "serviceWorker.ts"
Cohesion: 0.43
Nodes (5): checkValidServiceWorker(), Config, isLocalhost, register(), registerValidSW()

### Community 80 - "Executive Summary"
Cohesion: 0.33
Nodes (5): Executive Summary, Key Performance Targets, What is Jazebeh?, What is Planned for 1405, What Was Delivered in 1404

### Community 81 - "Campaign Flow Designer"
Cohesion: 0.33
Nodes (5): A/B Test — Winner Selection Flow, Campaign Flow Designer, Current Automation (If/Else — 1404), Flow Builder Constraints, Planned Visual Flow Builder (1405)

### Community 82 - "Jazebeh Guide Chatbot — Campaign-Building Assistant"
Cohesion: 0.33
Nodes (5): Compliance & Privacy Rules, Conversation Flow, Integration with Platform, Jazebeh Guide Chatbot — Campaign-Building Assistant, Recommendation Output per Conversation

### Community 83 - "Security & Privacy Architecture"
Cohesion: 0.33
Nodes (5): Overview, Privacy Targets, Role-Based Access Control Matrix, Security & Privacy Architecture, Tokenization Flow

### Community 84 - "overrides"
Cohesion: 0.50
Nodes (4): overrides, react-scripts, websocket-driver, typescript

### Community 85 - "Platform Module Map"
Cohesion: 0.40
Nodes (4): External API Surface (1405), Module Overview, Module Status Table, Platform Module Map

### Community 86 - "ML / AI Pipeline — Behavioral Profiling"
Cohesion: 0.40
Nodes (4): Drift Monitoring, ML / AI Pipeline — Behavioral Profiling, Model Cards Summary, Pipeline Stages

### Community 87 - "User Roles & Journeys"
Cohesion: 0.40
Nodes (4): Journey: Agency Manages Sub-Accounts, Journey: Brand Creates a Campaign, Role Map, User Roles & Journeys

### Community 88 - "Business Domain Expansion"
Cohesion: 0.40
Nodes (4): Business Domain Expansion, Deliverable per Category, Expansion Priority Criteria, Growth Plan: 4 → 30 Market Categories

### Community 89 - "Multi-Channel Architecture"
Cohesion: 0.40
Nodes (4): Channel Capabilities, Channel Routing & Fallback, Multi-Channel Architecture, Queue & Rate Management

### Community 90 - "Data Flow"
Cohesion: 0.50
Nodes (3): Data Flow, Data Lineage Summary, End-to-End: Event Capture → Model Output → Campaign

### Community 91 - "Smart Targeting execution: ambiguous finalization outcome"
Cohesion: 0.50
Nodes (3): Backend contract needed for complete recovery, Current limitation, Smart Targeting execution: ambiguous finalization outcome

### Community 93 - "useLanguage"
Cohesion: 0.08
Nodes (34): App(), DynamicBrand(), DynamicBrandProps, Footer(), Header(), LanguageSwitcher(), Sidebar(), SidebarItem (+26 more)

### Community 95 - "forbiddenContent.ts"
Cohesion: 0.33
Nodes (8): ForbiddenEntries, findForbiddenContentMatch(), forbiddenEntries, ForbiddenEntry, isWholeWord(), isWordCharacter(), matchIsExcluded(), normalizeForbiddenContent()

### Community 97 - "08-satrap-mobile-progress.md"
Cohesion: 0.40
Nodes (4): Checklist, Current checkpoint, Fixed decisions, Remaining steps

### Community 99 - "adminCampaignManagement/translations.ts"
Cohesion: 0.25
Nodes (6): campaign, copy, RESCHEDULE_MIN_LEAD_MINUTES, en, fa, map

### Community 104 - "CampaignCreationPage.tsx"
Cohesion: 0.16
Nodes (28): invalidateExecutionReservationIfInputsChanged(), CampaignProbe(), EnsureCampaignProbe(), ExecutionReservationInvalidationProbe(), ResetCampaignProbe(), TestPreviewInvalidationProbe(), useCampaign(), BudgetEditor() (+20 more)

### Community 105 - "adminCustomerManagement/AdminCustomerManagementPage.tsx"
Cohesion: 0.07
Nodes (46): MobileExpandableFields(), MobileExpandableFieldsProps, DisclosureList(), AdminCustomerManagementPage(), adminCustomerManagementApi, CampaignDetailsModal(), CampaignDetailsModalProps, CampaignSpecInfoGrid() (+38 more)

### Community 106 - "useCampaignReschedule.ts"
Cohesion: 0.29
Nodes (11): RESCHEDULE_HOUR_END, RESCHEDULE_HOUR_START, getDefaultRescheduleDate(), getTehranHour(), getTehranParts(), tehranDateFormatter, tehranWallTimeToUtc(), toTehranPickerDate() (+3 more)

### Community 107 - "CreateBundlePage.tsx"
Cohesion: 0.21
Nodes (14): contentEn, contentFa, contentI18n, resetBundlesCache(), useUrlValidation(), BundleEditSection(), BundleFormActions(), BundleFormHeader() (+6 more)

### Community 108 - "HistoryTable.tsx"
Cohesion: 0.31
Nodes (9): buildHistoryRows(), getDepositMethodLabel(), getPositive(), HistoryKind, HistoryRow, HistoryTable(), HistoryTableProps, InvoiceAction (+1 more)

### Community 109 - "adminCampaignManagement/utils.ts"
Cohesion: 0.27
Nodes (12): CampaignActionButtons(), ACTIONABLE_COMMENT_REQUIRED, CANCELLABLE_STATUSES, RESCHEDULABLE_STATUSES, WAITING_FOR_APPROVAL_STATUSES, canApproveOrRejectCampaign(), canCancelCampaign(), canRescheduleCampaign() (+4 more)

### Community 110 - "CampaignRow.tsx"
Cohesion: 0.20
Nodes (13): CampaignRow(), campaign, CampaignRowHarness(), copy, CampaignStatusBadge(), CampaignStatusBadgeProps, TruncatedTableCell(), TruncatedTableCellProps (+5 more)

### Community 111 - "PaymentStep.tsx"
Cohesion: 0.13
Nodes (17): CampaignPaymentStep(), CampaignPaymentStepProps, ExecutionReservationState, activeLineNumbersCache, activeLineNumbersFetchInFlight, LineNumberOption, useLineNumbers(), CostBreakdownCard() (+9 more)

### Community 112 - "browserslist"
Cohesion: 0.67
Nodes (3): browserslist, development, production

### Community 113 - "AdminTransactionsSection.tsx"
Cohesion: 0.19
Nodes (13): AdminSavedInvoicePreview(), AdminTransactionsSection(), AdminTransactionsSectionProps, afterTaxAmount(), InvoiceLookup, isUuid(), toRfc3339(), useAdminTransactions() (+5 more)

### Community 114 - "invoicePayload.ts"
Cohesion: 0.30
Nodes (13): AdminHtmlInvoiceDraft, AdminHtmlInvoiceItemDraft, buildAdminTransactionInvoiceRequest(), invalidOrMissing(), isInvoiceDraftValid(), isInvoiceQuantityValid(), itemRequest(), MAX_SAFE_INTEGER (+5 more)

### Community 115 - ".request"
Cohesion: 0.05
Nodes (7): ApiService, BundleActionFileItem, CampaignActionMetric, CloneCampaignResponse, SmartTargetingExecutionCalculationResponse, StartSmartTargetingCapacityCalculationRequest, ProformaPreviewResponse

### Community 120 - "layer3Stats.ts"
Cohesion: 0.29
Nodes (3): Layer3Stat, layer3StatsData, _statsByLayer3

### Community 121 - "21 — Admin invoice backend alignment plan"
Cohesion: 0.14
Nodes (13): 21 — Admin invoice backend alignment plan, Association and deletion, Confirmed backend contract, Data and calculations, Milestone 1 — Review baseline and align the document, Milestone 2 — Typed services and live association discovery, Milestone 3 — Live creation, saved viewing, and supported deletion, Milestone 4 — Verification and handoff (+5 more)

### Community 122 - "HistoryModal.tsx"
Cohesion: 0.23
Nodes (9): react-date-object, FiltersBarProps, HistoryModalProps, StatsSummaryProps, DiscountHistoryItem, UseDiscountHistoryReturn, AgencyReportTranslations, CustomerManagementLocale (+1 more)

### Community 123 - "platformSettings.ts"
Cohesion: 0.21
Nodes (10): TestMessageSectionProps, UseCampaignTestMessageParams, MediaPreviewCell(), MediaPreviewCellProps, PlatformSettingsModalProps, PlatformSettingsTable(), PlatformSettingsTableProps, ListPlatformSettingsResponse (+2 more)

### Community 133 - "CreateDiscountModal.tsx"
Cohesion: 0.36
Nodes (7): AgencyCalculatorModal(), CalculatorProps, formatNumber(), CalculatorTranslations, calculatorTranslations, CreateDiscountModalProps, CustomerInfo

### Community 134 - "PlatformSettingsForm.tsx"
Cohesion: 0.31
Nodes (8): BUSINESS_LICENSE_TYPES, FileUploadRow(), FileUploadRowProps, hasMinimumImageDimensions(), isImageFile(), MULTIMEDIA_TYPES, PlatformSettingsForm(), PlatformSettingsFormProps

### Community 135 - "hooks/useBundles.ts"
Cohesion: 0.39
Nodes (5): buildCustomerOptions(), list, useBundles(), UseBundlesOptions, getBundleTargetCustomerName()

### Community 136 - "Button.tsx"
Cohesion: 0.29
Nodes (4): ButtonProps, BundleFormHeaderProps, BundleTagScoresPaginationProps, PAGE_SIZE_OPTIONS

### Community 137 - "40 — Remove public pro forma invoice images (Step 4)"
Cohesion: 0.33
Nodes (5): 40 — Remove public pro forma invoice images (Step 4), Checks, Commit, Completed, Release action

### Community 138 - "20 — Admin HTML invoice editor, Milestone 1"
Cohesion: 0.40
Nodes (4): 20 — Admin HTML invoice editor, Milestone 1, Backend contract review, Changes, Verification

### Community 139 - "Admin HTML invoice lifecycle"
Cohesion: 0.40
Nodes (4): Admin HTML invoice lifecycle, Backend and acceptance limitations, Changes, Verification

### Community 140 - "36 — Customer invoice PDF download (Step 1)"
Cohesion: 0.40
Nodes (4): 36 — Customer invoice PDF download (Step 1), Checks, Commit, Completed

### Community 141 - "38 — Customer structured invoice PDF download (Step 2)"
Cohesion: 0.40
Nodes (4): 38 — Customer structured invoice PDF download (Step 2), Checks, Commit, Completed

### Community 142 - "39 — Admin invoice private images (Step 3)"
Cohesion: 0.40
Nodes (4): 39 — Admin invoice private images (Step 3), Checks, Commit, Completed

### Community 143 - "41 — Invoice download verification (Step 5)"
Cohesion: 0.40
Nodes (4): 41 — Invoice download verification (Step 5), Automated checks, Commit, Runtime checks

### Community 144 - "22 — Typed admin transaction invoice API"
Cohesion: 0.50
Nodes (3): 22 — Typed admin transaction invoice API, Changes, Verification

### Community 149 - "engines"
Cohesion: 0.67
Nodes (3): engines, node, npm

### Community 150 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

## Knowledge Gaps
- **5 isolated node(s):** `prettier`, `eslint:recommended`, `plugin:react-hooks/recommended`, `plugin:react/recommended`, `plugin:@typescript-eslint/recommended`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 857 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `LoginPage` to `ErrorBoundary.tsx`, `useCampaign.tsx`, `useAuth`, `useLoginForm.ts`, `CreateDiscountModal.tsx`, `admin.ts`, `adminLineNumbers/utils.ts`, `useCampaignTestMessage.ts`, `SmartTargetingExactCapacity.tsx`, `Button.tsx`, `bundle.ts`, `hooks/useBundles.ts`, `bundles/utils.ts`, `SmartTargetingTestSamplingPreview.tsx`, `signup/SignupPage.tsx`, `ResetPasswordPage.tsx`, `CustomerManagementPage.tsx`, `SegmentStep.tsx`, `AdminPlatformSettingsPage.tsx`, `WalletPage.tsx`, `AdminChargeWalletSection.tsx`, `CustomerManagementPage.tsx`, `cpaCalculator/utils.ts`, `BundlesCopy`, `ToastContainer.tsx`, `reports/components/CampaignsTable.tsx`, `campaignUtils.ts`, `useAdminLoginFlow.ts`, `ReportDetailsModal.tsx`, `BundleTagEvaluationSection.tsx`, `SmartTargetingTestSamplingPreview.test.tsx`, `PlatformSettingsForm.tsx`, `BundleDetailPage.tsx`, `SmartTargetingTagsTable.tsx`, `ProformaPreview.tsx`, `useCampaignFilters.ts`, `dependencies`, `Stepper.tsx`, `wallet/translations.ts`, `useAuth`, `segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx`, `AdminHtmlInvoiceEditor.tsx`, `react`, `services/api.ts`, `BundleActionDataSection.tsx`, `adminCampaignManagement/components/CampaignDetailsModal.tsx`, `package.json`, `AdminCampaignManagementCopy`, `ContentStep.tsx`, `payments.ts`, `ReportSmartTargetingTagsTable.tsx`, `AdminCampaignsPage.tsx`, `BudgetStep.tsx`, `BundleLinkDetailsSection.tsx`, `BundleInfoCard.tsx`, `ForgotPasswordPage.tsx`, `src/index.tsx`, `PlatformSettingsPage.tsx`, `useLanguage`, `adminCampaignManagement/translations.ts`, `CampaignCreationPage.tsx`, `adminCustomerManagement/AdminCustomerManagementPage.tsx`, `useCampaignReschedule.ts`, `CreateBundlePage.tsx`, `HistoryTable.tsx`, `adminCampaignManagement/utils.ts`, `CampaignRow.tsx`, `PaymentStep.tsx`, `AdminTransactionsSection.tsx`, `HistoryModal.tsx`, `platformSettings.ts`?**
  _High betweenness centrality (0.272) - this node is a cross-community bridge._
- **What connects `prettier`, `eslint:recommended`, `plugin:react-hooks/recommended` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useAuth` be split into smaller, more focused modules?**
  _Cohesion score 0.13124274099883856 - nodes in this community are weakly interconnected._
- **Why does `ApiService` connect `.request` to `useAuth`, `services/api.ts`, `ReportDetailsModal.tsx`, `useCampaignTestMessage.ts`, `SmartTargetingExactCapacity.tsx`, `SmartTargetingTestSamplingPreview.tsx`, `SegmentStep.tsx`, `reports/components/CampaignsTable.tsx`, `SmartTargetingTestSamplingPreview.test.tsx`, `.requestBinary`, `SmartTargetingTagsTable.tsx`, `.autoSelectCampaignSmartTargetingTags`, `useAuth`, `services/api.ts`, `BundleActionDataSection.tsx`, `ContentStep.tsx`, `ReportSmartTargetingTagsTable.tsx`, `BudgetStep.tsx`, `BundleInfoCard.tsx`, `PlatformSettingsPage.tsx`, `CampaignCreationPage.tsx`, `CreateBundlePage.tsx`, `PaymentStep.tsx`, `platformSettings.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `useLoginForm.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05886708626434654 - nodes in this community are weakly interconnected._
- **Why does `ApiResponse` connect `ApiResponse` to `useAdminLoginFlow.ts`, `useCampaign.tsx`, `32 — Wallet structured invoices`, `SmartTargetingTestSamplingPreview.test.tsx`, `admin.ts`, `adminLineNumbers/utils.ts`, `useCampaignTestMessage.ts`, `adminCustomerManagement/AdminCustomerManagementPage.tsx`, `bundle.ts`, `signup/SignupPage.tsx`, `services/api.ts`, `getApiUrl`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `services/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05647840531561462 - nodes in this community are weakly interconnected._