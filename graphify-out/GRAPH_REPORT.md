# Graph Report - jazebeh.ir-frontend  (2026-11-30)

## Corpus Check
- 412 files · ~216,154 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 30 file(s) not represented in the graph (top: .ttf 16, (none) 5, .conf 4)

## Summary
- 2400 nodes · 7170 edges · 124 communities (114 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e3ad2dbd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useLanguage
- ApiService
- ReportDetailsModal.tsx
- auth/api.ts
- services/api.ts
- admin.ts
- Button
- useAuth
- segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx
- SmartTargetingExactCapacity.tsx
- ApiResponse
- useAdminCustomerManagement.ts
- board/00-index.md
- CampaignCreationPage.tsx
- SmartTargetingTestSamplingPreview.tsx
- signup/SignupPage.tsx
- adminLineNumbers/utils.ts
- with
- FormField
- SegmentStep.tsx
- AdminPlatformSettingsPage.tsx
- wallet/translations.ts
- BundleDetailPage.tsx
- with
- parameters
- useCampaign.tsx
- cpaCalculator/utils.ts
- bundles/utils.ts
- Marketing Platform
- BundlesCopy
- adminCampaignManagement/utils.ts
- usePlatformSettings.ts
- useAdminLoginFlow.ts
- scripts
- BundleTagEvaluationSection.tsx
- SmartTargetingTagsTable.tsx
- Card
- ContentStep
- campaignCreationDraft.ts
- services/api.ts
- adminCampaignManagement/constants.ts
- useCampaignTestMessage.ts
- compilerOptions
- PaymentStep.tsx
- dependencies
- useAuth
- AdminChargeWalletSection.tsx
- ref_jest_globals
- platformSettings/components/PlatformSettingsTable.tsx
- package.json
- generate-forbidden-terms.mjs
- PlatformSettingsForm.tsx
- campaignUtils.ts
- BundleInfoSection.tsx
- login/components/index.ts
- updates
- agency.ts
- .request
- .verifyLogin
- adminCampaignManagement/components/CampaignDetailsModal.tsx
- App.tsx
- AdminCampaignManagementCopy
- adminCustomerManagement/AdminCustomerManagementPage.tsx
- extends
- manifest.json
- forbiddenContent.ts
- AdminCampaignsPage.tsx
- useCampaignReschedule.ts
- BundleActionDataSection.tsx
- docs/00-index.md
- useNavigation
- useLanguage.tsx
- useDashboardPricingCalculation.ts
- KPI & Success Metrics
- ErrorBoundary.tsx
- adminCampaignManagement/translations.ts
- Ops Runbook — Overview
- src/index.tsx
- ScheduleCard.tsx
- serviceWorker.ts
- Executive Summary
- Campaign Flow Designer
- Jazebeh Guide Chatbot — Campaign-Building Assistant
- Security & Privacy Architecture
- engines
- Platform Module Map
- ML / AI Pipeline — Behavioral Profiling
- User Roles & Journeys
- Business Domain Expansion
- Multi-Channel Architecture
- Data Flow
- Smart Targeting execution: ambiguous finalization outcome
- iranCities.ts
- AudienceGrade
- payments.ts
- Reproducing the OWASP ZAP report
- useLoginForm.ts
- sample.ts
- useAuth.tsx
- react-app-env.d.ts
- login/index.tsx
- environment.ts
- proforma.ts
- apiService
- useAdminCustomerManagement.ts
- PlatformSettingsPage.tsx
- WalletPage.tsx
- ResetPasswordPage.tsx
- reports/components/CampaignsTable.tsx
- HistoryTable.tsx
- CampaignFlowErrorHandler.ts
- platformSettings.ts
- hooks/useBundles.ts
- useCampaignAudienceClickReportExport.ts
- DepositReceiptSection.tsx
- .autoSelectCampaignSmartTargetingTags
- BaleTermsRoute.tsx
- .calculateCampaignCost
- .listBundleSmartTargetingTags
- 05-campaign-picker-pagination.md

## God Nodes (most connected - your core abstractions)
1. `react` - 249 edges
2. `ApiService` - 151 edges
3. `useLanguage()` - 137 edges
4. `Button()` - 85 edges
5. `useAuth()` - 85 edges
6. `useToast()` - 85 edges
7. `lucide-react` - 70 edges
8. `apiService` - 61 edges
9. `ApiResponse` - 60 edges
10. `AdminApiService` - 59 edges

## Surprising Connections (you probably didn't know these)
- `SelectionHarness()` --calls--> `SmartTargetingTagsTable()`  [EXTRACTED]
  src/components/campaign/segment/SmartTargetingTagsTable.test.tsx → src/components/campaign/segment/SmartTargetingTagsTable.tsx
- `BundlesFiltersBarProps` --references--> `BundlesCopy`  [EXTRACTED]
  src/pages/bundles/components/BundlesFiltersBar.tsx → src/pages/bundles/translations.ts
- `BundlesPaginationProps` --references--> `BundlesCopy`  [EXTRACTED]
  src/pages/bundles/components/BundlesPagination.tsx → src/pages/bundles/translations.ts
- `BundleDesktopColumn` --references--> `BundleListItem`  [EXTRACTED]
  src/pages/bundles/components/BundlesTable.tsx → src/types/bundle.ts
- `BundleMobileField` --references--> `BundleListItem`  [EXTRACTED]
  src/pages/bundles/components/BundlesTable.tsx → src/types/bundle.ts

## Import Cycles
- 2-file cycle: `src/App.tsx -> src/index.tsx -> src/App.tsx`

## Communities (124 total, 10 thin omitted)

### Community 0 - "useLanguage"
Cohesion: 0.13
Nodes (28): ADMIN_PROTECTED_PAGES, AuthRouter(), PageType, LoadingSpinner(), LoadingSpinnerProps, useLanguage(), useTranslation(), TranslationKey (+20 more)

### Community 1 - "ApiService"
Cohesion: 0.09
Nodes (3): ApiService, ExportCampaignAudienceReportRequest, ProformaPreviewResponse

### Community 2 - "ReportDetailsModal.tsx"
Cohesion: 0.19
Nodes (23): FALLBACK_VALUE, formatDisplayValue(), formatNumberValue(), getBundleCategoryValue(), getBundleJobValue(), getCampaignCostValue(), getPhaseLabel(), getPlatformChannelLabel() (+15 more)

### Community 3 - "auth/api.ts"
Cohesion: 0.20
Nodes (17): AUTH_ERROR_CODES, authRequest(), createAuthErrorResponse(), createTimeoutSignal(), formatPhoneNumber(), getHttpErrorCode(), getStoredAccessToken(), isValidUrl() (+9 more)

### Community 4 - "services/api.ts"
Cohesion: 0.05
Nodes (29): ActiveLineNumberItem, AudienceSpecLevel2, CalculateCampaignCapacityRequest, CalculateCampaignCapacityResponse, CreateCampaignPayload, CreateCampaignResponse, CreateSMSCampaignResponse, CustomFilter (+21 more)

### Community 5 - "admin.ts"
Cohesion: 0.08
Nodes (44): AdminMutationResponse, AdminMultimediaResponse, AdminAddPlatformSettingsMetadataRequest, AdminAddPlatformSettingsMetadataResponse, AdminApproveCampaignResponse, AdminCancelCampaignRequest, AdminCancelCampaignResponse, AdminChangePlatformSettingsStatusRequest (+36 more)

### Community 6 - "Button"
Cohesion: 0.07
Nodes (53): react, react-date-object, AgencyCalculatorModal(), CalculatorProps, formatNumber(), CalculatorTranslations, calculatorTranslations, WalletBalanceCardProps (+45 more)

### Community 7 - "useAuth"
Cohesion: 0.14
Nodes (24): BulkClickReportActionBar(), BulkClickReportActionBarProps, BulkHideActionBar(), BulkHideActionBarProps, BulkUnhideActionBar(), BulkUnhideActionBarProps, FiltersBar(), FiltersBarProps (+16 more)

### Community 8 - "segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx"
Cohesion: 0.10
Nodes (43): AdminSegmentPriceFactorsPage(), adminSegmentPriceFactorsApi, PagePricesSection(), PagePricesSectionProps, SUPPORTED_PLATFORMS, PlatformBasePricesSection(), PlatformBasePricesSectionProps, SUPPORTED_PLATFORMS (+35 more)

### Community 9 - "SmartTargetingExactCapacity.tsx"
Cohesion: 0.14
Nodes (30): CalculationBaseline, CalculationUpdateSource, EMPTY_CALCULATION_CODES, ExactCapacityCopy, NON_RETRYABLE_POLL_ERRORS, SCORE_CLASSES, SmartTargetingExactCapacity(), ACTIVE_STATUSES (+22 more)

### Community 10 - "ApiResponse"
Cohesion: 0.13
Nodes (3): getApiUrl(), AdminApiService, ApiResponse

### Community 11 - "useAdminCustomerManagement.ts"
Cohesion: 0.10
Nodes (27): CampaignDetailsModal(), CampaignDetailsModalProps, CampaignSpecInfoGrid(), CampaignSpecInfoItem(), CampaignSpecSection(), CampaignSpecTextBlock(), CustomersTable(), CustomersTableProps (+19 more)

### Community 12 - "board/00-index.md"
Cohesion: 0.04
Nodes (37): Documents, Jazebeh — Board & Investor Package, How Jazebeh Earns Revenue, How Value is Created, Our Answer, The Problem, Value Proposition, Who Benefits (+29 more)

### Community 13 - "CampaignCreationPage.tsx"
Cohesion: 0.12
Nodes (29): Stepper(), StepperProps, CampaignProbe(), EnsureCampaignProbe(), ExecutionReservationInvalidationProbe(), ResetCampaignProbe(), TestPreviewInvalidationProbe(), useCampaign() (+21 more)

### Community 14 - "SmartTargetingTestSamplingPreview.tsx"
Cohesion: 0.13
Nodes (36): AMBIGUOUS_START_ERRORS, EMPTY_CALCULATION_CODES, isNotCalculatedResponse(), NON_RETRYABLE_POLL_ERRORS, SamplingJob, SmartTargetingTestSamplingPreview(), SmartTargetingTestSamplingCalculationResponse, SmartTargetingTestSamplingPreviewResponse (+28 more)

### Community 15 - "signup/SignupPage.tsx"
Cohesion: 0.09
Nodes (44): CategoryJobFields(), CategoryJobStrings, Props, getJobCategories(), jobCategoryI18n, JobCategoryLocale, JobCategoryMap, AccountTypeSelect() (+36 more)

### Community 16 - "adminLineNumbers/utils.ts"
Cohesion: 0.11
Nodes (35): adminLineNumbersApi, createUnauthorizedResponse(), createUnexpectedErrorResponse(), withAdminAccessToken(), CreateLineNumberModal(), CreateLineNumberModalProps, LineNumbersReportTableProps, LineNumbersTable() (+27 more)

### Community 17 - "with"
Cohesion: 0.07
Nodes (39): name, runs-on, steps, concurrency, cancel-in-progress, group, env, NODE_VERSION (+31 more)

### Community 18 - "FormField"
Cohesion: 0.16
Nodes (14): LineNumberCard(), LineNumberCardProps, PlatformSettingsCard(), PlatformSettingsCardProps, PlatformSettingsOption, AVAILABLE_DOMAINS, ShortLinkDomainCard(), ShortLinkDomainCardProps (+6 more)

### Community 19 - "SegmentStep.tsx"
Cohesion: 0.11
Nodes (35): BundleInfoCard(), LevelTwoCard(), LevelTwoCardProps, hasDraftJobValue(), isAudienceTargetingMethod(), LevelStep(), PersistedCampaignContext, resolveAudienceTargetingMethod() (+27 more)

### Community 20 - "AdminPlatformSettingsPage.tsx"
Cohesion: 0.11
Nodes (25): adminPlatformSettingsApi, MetadataModalProps, PlatformSettingsTableProps, StatusChangeModalProps, AdminPlatformSettingsCopy, adminPlatformSettingsTranslations, en, fa (+17 more)

### Community 21 - "wallet/translations.ts"
Cohesion: 0.16
Nodes (13): BalanceSummaryProps, ChargeFormProps, PaymentSummaryModalProps, WalletHeaderProps, emptyBalances, UseWalletBalanceReturn, WalletBalances, WalletCopy (+5 more)

### Community 22 - "BundleDetailPage.tsx"
Cohesion: 0.17
Nodes (24): BundleDetailPage(), BundleDetailActionBar(), BundleDetailHeader(), BundleLinkDetailsSection(), BundleOverviewSection(), BundleQuickAccessSection(), BundlesFiltersBar(), BundlesFiltersBarProps (+16 more)

### Community 23 - "with"
Cohesion: 0.06
Nodes (31): name, permissions, runs-on, steps, env, NPM_CONFIG_LEGACY_PEER_DEPS, REGISTRY, jobs (+23 more)

### Community 24 - "parameters"
Cohesion: 0.06
Nodes (30): includePaths, name, urls, env, contexts, parameters, vars, jobs (+22 more)

### Community 25 - "useCampaign.tsx"
Cohesion: 0.15
Nodes (25): SmartTargetingTestSamplingSyncOptions, registerCampaignClearFunction(), CampaignContext, CampaignContextType, CampaignProvider(), CampaignProviderProps, createDefaultCampaignData(), getStoredCampaignData() (+17 more)

### Community 26 - "cpaCalculator/utils.ts"
Cohesion: 0.15
Nodes (25): CpaCalculatorModal(), CpaCalculatorProps, accentClassByType, CpaCalculatorFieldCard(), CpaCalculatorFieldCardProps, cpaCalculatorTranslations, CpaCalculatorTranslations, CpaFieldDefinition (+17 more)

### Community 27 - "bundles/utils.ts"
Cohesion: 0.17
Nodes (21): BundlePerformanceSection(), BundlesPagination(), BundlesPaginationProps, PAGE_SIZE_OPTIONS, BundleDesktopColumn, BundleMobileField, BundlesTable(), renderTruncatedText() (+13 more)

### Community 28 - "Marketing Platform"
Cohesion: 0.07
Nodes (28): 🚀 Available Scripts, CI/CD Pipeline, 🔧 Configuration, 🤝 Contributing, Deployment Options, 🐳 Docker Deployment, Docker Deployment, 🌟 Features (+20 more)

### Community 29 - "BundlesCopy"
Cohesion: 0.11
Nodes (31): bundlesApi, BundleDetailActionBarProps, BundleDetailHeaderProps, BundleEditSectionProps, BundleLinkDetailsSectionProps, BundleOverviewSectionProps, BundlePerformanceSectionProps, BundleQuickAccessSectionProps (+23 more)

### Community 30 - "adminCampaignManagement/utils.ts"
Cohesion: 0.18
Nodes (20): CampaignActionButtons(), CampaignActionButtonsProps, CampaignRow(), CampaignStatusBadge(), CampaignStatusBadgeProps, TruncatedTableCell(), TruncatedTableCellProps, canApproveOrRejectCampaign() (+12 more)

### Community 31 - "usePlatformSettings.ts"
Cohesion: 0.22
Nodes (9): Action, FormState, FormValidationResult, initialState, PlatformSettingsErrorCodes, reducer(), State, usePlatformSettings() (+1 more)

### Community 32 - "useAdminLoginFlow.ts"
Cohesion: 0.17
Nodes (20): AdminCaptchaStep(), AdminCaptchaStepProps, AdminOtpStep(), AdminOtpStepProps, AdminLoginStep, isAdminSessionResponse(), OtpChallengeState, useAdminLoginFlow() (+12 more)

### Community 33 - "scripts"
Cohesion: 0.07
Nodes (27): scripts, analyze, build, build:production, check, deploy:production, deploy:yamata, eject (+19 more)

### Community 34 - "BundleTagEvaluationSection.tsx"
Cohesion: 0.15
Nodes (21): BundleTagEvaluationSection(), formatCodeLabel(), getTagTitle(), statusClasses, BundleTagScoresPagination(), defaultPagination(), normalizePagination(), toSafeNumber() (+13 more)

### Community 35 - "SmartTargetingTagsTable.tsx"
Cohesion: 0.18
Nodes (19): appendUniqueRows(), areSameIdSet(), createDefaultPagination(), getCapacityValue(), normalizeCapacityFilter(), normalizeFiniteNumber(), normalizePagination(), normalizePositiveInteger() (+11 more)

### Community 36 - "Card"
Cohesion: 0.10
Nodes (24): BudgetInputCard(), BudgetInputCardProps, BudgetStep(), MessageCountCard(), MessageCountCardProps, TestMessageSection(), PlatformSettingsCta(), PlatformSettingsCtaProps (+16 more)

### Community 37 - "ContentStep"
Cohesion: 0.29
Nodes (11): BaleMessageCard(), BaleMessageCardProps, ContentStep(), ACCEPTED_TYPES, MessageMediaCard(), MessageMediaCardProps, RubikaMessageCard(), RubikaMessageCardProps (+3 more)

### Community 38 - "campaignCreationDraft.ts"
Cohesion: 0.16
Nodes (16): PlatformOption, PlatformSelectionCard(), PlatformSelectionCardProps, CampaignPlatform, isAudienceTargetingMethod(), normalizeAudienceGrades(), normalizeCampaignResponseToDraft(), normalizePlatform() (+8 more)

### Community 39 - "services/api.ts"
Cohesion: 0.08
Nodes (26): ApiRequestOptions, BinaryApiResponse, CampaignAudienceClickReportJobStatus, ErrorDetail, GetPagePricesResponse, ListPlatformBasePricesResponse, SignupRequestPayload, UnauthorizedHandler (+18 more)

### Community 40 - "adminCampaignManagement/constants.ts"
Cohesion: 0.15
Nodes (16): AdminCampaignFiltersBarProps, ACTIONABLE_COMMENT_REQUIRED, CAMPAIGN_STATUSES, CANCELLABLE_STATUSES, DEFAULT_CAMPAIGN_STATUS_FILTER, RESCHEDULABLE_STATUSES, RESCHEDULE_HOUR_END, RESCHEDULE_HOUR_START (+8 more)

### Community 41 - "useCampaignTestMessage.ts"
Cohesion: 0.42
Nodes (7): getTestMessageChecks(), getTestMessageValidationErrorCode(), TestMessageChecks, TestMessageValidationErrorCode, getValidationMessage(), isValidLocalTargetPhoneNumber(), useCampaignTestMessage()

### Community 42 - "compilerOptions"
Cohesion: 0.08
Nodes (24): compilerOptions, allowJs, allowSyntheticDefaultImports, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, jsx, lib (+16 more)

### Community 43 - "PaymentStep.tsx"
Cohesion: 0.16
Nodes (17): CampaignPaymentStep(), CampaignPaymentStepProps, ExecutionReservationState, activeLineNumbersCache, activeLineNumbersFetchInFlight, LineNumberOption, useLineNumbers(), PaymentStep() (+9 more)

### Community 44 - "dependencies"
Cohesion: 0.08
Nodes (31): author, dependencies, autoprefixer@^10.4.0, lucide-react@^0.263.1, postcss@^8.4.0, react@^18.2.0, react-date-object@^2.1.9, react-hook-form@^7.54.2 (+23 more)

### Community 45 - "useAuth"
Cohesion: 0.47
Nodes (9): resetBundlesCache(), useUrlValidation(), useAuth(), BundleEditSection(), BundleFormActions(), BundleInfoSection(), BundleTestCustomerSection(), CreateBundlePage() (+1 more)

### Community 46 - "AdminChargeWalletSection.tsx"
Cohesion: 0.12
Nodes (27): lucide-react, Props, ConfirmationModal(), ConfirmationModalProps, SessionExpiredModalProps, Language, useToast(), adminPaymentsApi (+19 more)

### Community 47 - "ref_jest_globals"
Cohesion: 0.10
Nodes (15): @testing-library/jest-dom@^6.6.3, @testing-library/jest-dom, @testing-library/react, campaignLevelEn, campaignLevelFa, campaignLevelI18n, mockedApiService, mockedApiService (+7 more)

### Community 48 - "platformSettings/components/PlatformSettingsTable.tsx"
Cohesion: 0.27
Nodes (8): TestMessageSectionProps, UseCampaignTestMessageParams, MediaPreviewCell(), MediaPreviewCellProps, PlatformSettingsModalProps, PlatformSettingsTable(), PlatformSettingsTableProps, PlatformSettingsItem

### Community 49 - "package.json"
Cohesion: 0.09
Nodes (18): devDependencies, eslint@^8.57.1, eslint-config-prettier@^10.1.8, eslint-plugin-react@^7.37.5, eslint-plugin-react-hooks@^4.6.2, prettier@^3.8.1, @testing-library/react@^14.3.1, @testing-library/user-event@^14.6.1 (+10 more)

### Community 50 - "generate-forbidden-terms.mjs"
Cohesion: 0.11
Nodes (13): entries, outputPath, projectDirectory, scriptDirectory, sourcePath, externalCss, packageMetadata, root (+5 more)

### Community 51 - "PlatformSettingsForm.tsx"
Cohesion: 0.31
Nodes (8): BUSINESS_LICENSE_TYPES, FileUploadRow(), FileUploadRowProps, hasMinimumImageDimensions(), isImageFile(), MULTIMEDIA_TYPES, PlatformSettingsForm(), PlatformSettingsFormProps

### Community 52 - "campaignUtils.ts"
Cohesion: 0.24
Nodes (13): MessageTextCard(), MessageTextCardProps, useLinkCharacter(), calculateSMSParts(), calculateTotalCharacterCount(), countCharacters(), DEFAULT_FINALIZE_SCHEDULE_DELAY_MS, DEFAULT_SHORT_LINK_DOMAIN (+5 more)

### Community 53 - "BundleInfoSection.tsx"
Cohesion: 0.21
Nodes (13): contentEn, contentFa, contentI18n, LinkInsertionCard(), LinkInsertionCardProps, ENCODED_UID_PLACEHOLDER, escapeRegExp(), hasUidPlaceholder() (+5 more)

### Community 54 - "login/components/index.ts"
Cohesion: 0.13
Nodes (13): FormErrorAlert(), FormErrorAlertProps, IdentifierField(), IdentifierFieldProps, LoginHeader(), LoginHeaderProps, OtpField(), OtpFieldProps (+5 more)

### Community 55 - "updates"
Cohesion: 0.12
Nodes (15): dependency-type, dev-dependencies, production-dependencies, dependency-type, day, interval, time, timezone (+7 more)

### Community 56 - "agency.ts"
Cohesion: 0.13
Nodes (10): AgencyCustomerOption, UseAgencyCustomersReturn, AgencyActiveDiscountItem, AgencyCustomerDiscountItem, AgencyCustomerListItem, AgencyCustomerReportItem, AgencyCustomerReportResponse, ListAgencyActiveDiscountsResponse (+2 more)

### Community 57 - ".request"
Cohesion: 0.07
Nodes (6): BundleActionFileItem, CampaignActionMetric, CloneCampaignResponse, SmartTargetingCapacityCalculationResponse, SmartTargetingExecutionCalculationResponse, StartSmartTargetingCapacityCalculationRequest

### Community 58 - ".verifyLogin"
Cohesion: 0.31
Nodes (4): AdminCaptchaVerifyRequest, AdminLoginResponse, AdminLoginVerifyOTPRequest, AdminLoginVerifyOTPResponse

### Community 59 - "adminCampaignManagement/components/CampaignDetailsModal.tsx"
Cohesion: 0.24
Nodes (13): CampaignDetailsModal(), DetailField(), DetailFieldProps, DetailSection(), DetailSectionProps, flattenStatistics(), formatNumber(), formatStatisticValue() (+5 more)

### Community 60 - "App.tsx"
Cohesion: 0.12
Nodes (23): App(), DynamicBrand(), DynamicBrandProps, Footer(), Header(), LanguageSwitcher(), Sidebar(), SidebarItem (+15 more)

### Community 61 - "AdminCampaignManagementCopy"
Cohesion: 0.29
Nodes (12): ActionModalProps, CampaignDetailsModalProps, CampaignRowProps, CampaignsTableProps, HEADERS, RescheduleCampaignModalProps, CampaignActionType, UseCampaignActionsOptions (+4 more)

### Community 62 - "adminCustomerManagement/AdminCustomerManagementPage.tsx"
Cohesion: 0.38
Nodes (7): AdminCustomerManagementPage(), FiltersBar(), TotalsGrid(), getAdminCustomerManagementCopy(), formatDateTime(), formatNumber(), toPct()

### Community 63 - "extends"
Cohesion: 0.17
Nodes (11): extends, prettier, parser, plugins, version, settings, react, eslint:recommended (+3 more)

### Community 64 - "manifest.json"
Cohesion: 0.17
Nodes (11): background_color, categories, description, display, icons, lang, name, orientation (+3 more)

### Community 65 - "forbiddenContent.ts"
Cohesion: 0.32
Nodes (9): ForbiddenEntries, containsForbiddenContent(), findForbiddenContentMatch(), forbiddenEntries, ForbiddenEntry, isWholeWord(), isWordCharacter(), matchIsExcluded() (+1 more)

### Community 66 - "AdminCampaignsPage.tsx"
Cohesion: 0.19
Nodes (18): adminCampaignManagementApi, ActionModal(), CampaignsTable(), FiltersBar(), RescheduleCampaignModal(), useCampaignActions(), useCampaignFilters(), mergeItems() (+10 more)

### Community 67 - "useCampaignReschedule.ts"
Cohesion: 0.44
Nodes (8): getDefaultRescheduleDate(), getTehranHour(), getTehranParts(), tehranDateFormatter, tehranWallTimeToUtc(), toTehranPickerDate(), useCampaignReschedule(), toDateTimeLocalInputValue()

### Community 68 - "BundleActionDataSection.tsx"
Cohesion: 0.29
Nodes (9): ACTION_LEVELS, atr(), BUNDLE_ACTION_DATA_CHANGED, BundleActionDataSection(), count(), notifyBundleActionDataChanged(), pending(), BundleActionSummary (+1 more)

### Community 69 - "docs/00-index.md"
Cohesion: 0.20
Nodes (6): Documents, Jazebeh Platform — Documentation Index, Behavioral Event Schema — ER Diagram, Event Types, Milestone Summary, Project Roadmap — 1404 Completed vs 1405 Planned

### Community 70 - "useNavigation"
Cohesion: 0.15
Nodes (16): getRouteByPath(), isProtectedRoute(), normalizeRoutePath(), RouteConfig, NavigationContext, NavigationContextType, NavigationProviderProps, useNavigation() (+8 more)

### Community 71 - "useLanguage.tsx"
Cohesion: 0.14
Nodes (16): BudgetSelector(), BudgetSelectorProps, budgetEn, budgetFa, budgetI18n, useMessageCount(), Toast(), ToastProps (+8 more)

### Community 72 - "useDashboardPricingCalculation.ts"
Cohesion: 0.24
Nodes (9): buildPricingDrafts(), mapPricingErrorMessage(), PricingPlatformKey, PricingRowDraft, SUPPORTED_PLATFORMS, useDashboardPricingCalculation(), UseDashboardPricingCalculationParams, PagePriceItem (+1 more)

### Community 73 - "KPI & Success Metrics"
Cohesion: 0.22
Nodes (9): Baseline vs Target Comparison, Business, Data Quality, KPI & Success Metrics, Metric Tracking Dashboard (planned for 1405), Model Quality, Performance, Reliability (+1 more)

### Community 74 - "ErrorBoundary.tsx"
Cohesion: 0.25
Nodes (4): ErrorBoundary, ErrorBoundaryContent(), Props, State

### Community 75 - "adminCampaignManagement/translations.ts"
Cohesion: 0.25
Nodes (6): campaign, copy, RESCHEDULE_MIN_LEAD_MINUTES, en, fa, map

### Community 76 - "Ops Runbook — Overview"
Cohesion: 0.25
Nodes (7): Backup Schedule, Component Overview, Deployment Topology, Incident Response Steps, Monitoring Checks, Ops Runbook — Overview, System Architecture

### Community 77 - "src/index.tsx"
Cohesion: 0.25
Nodes (6): react-dom@^18.2.0, @tanstack/react-query@^5.59.16, react-dom, @tanstack/react-query, queryClient, root

### Community 78 - "ScheduleCard.tsx"
Cohesion: 0.43
Nodes (6): ScheduleCard(), ScheduleCardProps, getDefaultSchedule(), useScheduleTime(), isScheduleWithinTehranWindow(), MIN_SCHEDULE_LEAD_TIME_MS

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

### Community 84 - "engines"
Cohesion: 0.17
Nodes (9): browserslist, development, production, engines, node, npm, repository, type (+1 more)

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

### Community 93 - "AudienceGrade"
Cohesion: 0.13
Nodes (15): AudienceGradeCard(), AudienceGradeCardProps, GRADES, SmartTargetingExactCapacityProps, SCORE_CLASSES, SmartTargetingScoreClassCopy, SmartTargetingScoreClassSelector(), SmartTargetingScoreClassSelectorProps (+7 more)

### Community 95 - "payments.ts"
Cohesion: 0.14
Nodes (15): UseAdminDepositReceiptsReturn, DEFAULT_PAGINATION, UseDepositReceiptsReturn, AdminAddInvoiceToTransactionRequest, AdminListDepositReceiptsParams, AdminListTransactionsParams, AdminListTransactionsResponse, AdminTransactionCustomerInfo (+7 more)

### Community 97 - "useLoginForm.ts"
Cohesion: 0.16
Nodes (15): LoginStrings, ParsedLoginResponse, UseLoginFormOptions, LoginFormValues, LoginPageProps, LoginStep, AUTH_ENDPOINTS, AUTH_STORAGE_KEYS (+7 more)

### Community 99 - "useAuth.tsx"
Cohesion: 0.15
Nodes (10): AuthContext, AuthContextType, AuthProvider(), Customer, clearAllUserData(), clearCampaignData(), ERROR_MESSAGES, ErrorMessage (+2 more)

### Community 104 - "login/index.tsx"
Cohesion: 0.21
Nodes (10): parseLoginResponse(), useLoginForm(), LoginStrings, LoginLocale, loginTranslations, getLoginErrorMessage(), isLoginErrorCode(), LOGIN_ERROR_MESSAGES (+2 more)

### Community 105 - "environment.ts"
Cohesion: 0.22
Nodes (10): EnvironmentBanner(), BUNDLE_TAG_SCORES_FEATURE_FLAG_KEY, config, EnvironmentConfig, getEnvironmentConfig(), getProductionConfig(), isDevelopment(), isProduction() (+2 more)

### Community 106 - "proforma.ts"
Cohesion: 0.31
Nodes (12): buildProformaHtml(), DEFAULT_SELLER, escapeHtml(), isLegalBuyer(), LooseRecord, moneyFmt(), numberFmt(), pick() (+4 more)

### Community 107 - "apiService"
Cohesion: 0.30
Nodes (8): BundleInfoCardProps, BundleOption, bundlesCache, bundlesFetchInFlight, useBundles(), toOption(), useCampaignBundlePages(), apiService

### Community 108 - "useAdminCustomerManagement.ts"
Cohesion: 0.27
Nodes (10): adminCustomerManagementApi, getDefaultDateRange(), LoadParams, toDateTimeLocal(), toIsoIfValid(), useAdminCustomerManagement(), AdminCustomersSharesRequest, AdminCustomersSharesResponse (+2 more)

### Community 109 - "PlatformSettingsPage.tsx"
Cohesion: 0.29
Nodes (8): PlatformSelector(), PlatformSelectorProps, settingsTranslations, PlatformKey, consumeSettingsPlatformIntent(), isPlatformKey(), storeSettingsPlatformIntent(), toPlatformKey()

### Community 110 - "WalletPage.tsx"
Cohesion: 0.33
Nodes (8): BalanceSummary(), ChargeForm(), useWalletBalance(), useWalletHistory(), UseWalletHistoryReturn, formatWalletDatetime(), recommendedAmounts, WalletPage()

### Community 111 - "ResetPasswordPage.tsx"
Cohesion: 0.22
Nodes (6): forgotPasswordI18n, ForgotPasswordLocale, resetPasswordI18n, ResetPasswordLocale, ForgotPasswordPageProps, ResetPasswordPageProps

### Community 112 - "reports/components/CampaignsTable.tsx"
Cohesion: 0.36
Nodes (8): CampaignsTable(), CampaignsTableProps, getAggregatedTotalSent(), getAudienceDisplayValue(), formatPercentValue(), ReportDetailsModalProps, useCancelCampaign(), GetCampaignResponse

### Community 113 - "HistoryTable.tsx"
Cohesion: 0.31
Nodes (9): buildHistoryRows(), getDepositMethodLabel(), getPositive(), HistoryKind, HistoryRow, HistoryTable(), HistoryTableProps, InvoiceAction (+1 more)

### Community 114 - "CampaignFlowErrorHandler.ts"
Cohesion: 0.28
Nodes (7): handleCampaignFlowError(), normalizeErrorCode(), SupportedLanguage, CampaignFlowErrorCopy, campaignFlowErrorI18n, campaignFlowErrorsEn, campaignFlowErrorsFa

### Community 115 - "platformSettings.ts"
Cohesion: 0.22
Nodes (7): Option, platformSettingsCache, platformSettingsFetchInFlight, CreatePlatformSettingsRequest, CreatePlatformSettingsResponse, ListPlatformSettingsResponse, PlatformStatus

### Community 116 - "hooks/useBundles.ts"
Cohesion: 0.36
Nodes (8): buildCustomerOptions(), DEFAULT_PAGINATION, normalizePagination(), toSafeNumber(), useBundles(), UseBundlesOptions, getBundleTargetCustomerName(), BundlePagination

### Community 117 - "useCampaignAudienceClickReportExport.ts"
Cohesion: 0.39
Nodes (6): getExportErrorMessage(), useCampaignAudienceClickReportExport(), getClickReportErrorMessage(), useCampaignClickReportExport(), UseCampaignClickReportExportParams, downloadBlob()

### Community 118 - "DepositReceiptSection.tsx"
Cohesion: 0.36
Nodes (8): DepositReceiptSection(), DepositReceiptSectionProps, FilePayload, isValidDepositAmount(), readFileAsBase64(), useDepositReceipts(), getWalletCopy(), openProformaPreview()

### Community 119 - ".autoSelectCampaignSmartTargetingTags"
Cohesion: 0.33
Nodes (3): AutoSelectSmartTargetingTagsRequest, ReplaceSmartTargetingSelectionRequest, SmartTargetingSelectionResponse

### Community 120 - "BaleTermsRoute.tsx"
Cohesion: 0.60
Nodes (3): BaleTermsRoute(), BaleTermsPage(), BaleTermsPageProps

### Community 121 - ".calculateCampaignCost"
Cohesion: 0.40
Nodes (3): CalculateCampaignCostRequest, CalculateCampaignCostResponse, CalculateCampaignCostV2Request

## Knowledge Gaps
- **5 isolated node(s):** `prettier`, `eslint:recommended`, `plugin:react-hooks/recommended`, `plugin:react/recommended`, `plugin:@typescript-eslint/recommended`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 668 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Button` to `useLanguage`, `ReportDetailsModal.tsx`, `useAuth`, `segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx`, `SmartTargetingExactCapacity.tsx`, `useAdminCustomerManagement.ts`, `CampaignCreationPage.tsx`, `SmartTargetingTestSamplingPreview.tsx`, `signup/SignupPage.tsx`, `adminLineNumbers/utils.ts`, `FormField`, `SegmentStep.tsx`, `AdminPlatformSettingsPage.tsx`, `wallet/translations.ts`, `BundleDetailPage.tsx`, `useCampaign.tsx`, `cpaCalculator/utils.ts`, `bundles/utils.ts`, `BundlesCopy`, `adminCampaignManagement/utils.ts`, `usePlatformSettings.ts`, `useAdminLoginFlow.ts`, `BundleTagEvaluationSection.tsx`, `SmartTargetingTagsTable.tsx`, `Card`, `ContentStep`, `campaignCreationDraft.ts`, `adminCampaignManagement/constants.ts`, `useCampaignTestMessage.ts`, `PaymentStep.tsx`, `dependencies`, `useAuth`, `AdminChargeWalletSection.tsx`, `ref_jest_globals`, `platformSettings/components/PlatformSettingsTable.tsx`, `PlatformSettingsForm.tsx`, `campaignUtils.ts`, `BundleInfoSection.tsx`, `login/components/index.ts`, `agency.ts`, `adminCampaignManagement/components/CampaignDetailsModal.tsx`, `App.tsx`, `AdminCampaignManagementCopy`, `adminCustomerManagement/AdminCustomerManagementPage.tsx`, `AdminCampaignsPage.tsx`, `useCampaignReschedule.ts`, `BundleActionDataSection.tsx`, `useNavigation`, `useLanguage.tsx`, `useDashboardPricingCalculation.ts`, `ErrorBoundary.tsx`, `adminCampaignManagement/translations.ts`, `src/index.tsx`, `ScheduleCard.tsx`, `AudienceGrade`, `payments.ts`, `useLoginForm.ts`, `useAuth.tsx`, `login/index.tsx`, `environment.ts`, `apiService`, `useAdminCustomerManagement.ts`, `PlatformSettingsPage.tsx`, `WalletPage.tsx`, `ResetPasswordPage.tsx`, `reports/components/CampaignsTable.tsx`, `HistoryTable.tsx`, `platformSettings.ts`, `hooks/useBundles.ts`, `useCampaignAudienceClickReportExport.ts`, `DepositReceiptSection.tsx`, `BaleTermsRoute.tsx`?**
  _High betweenness centrality (0.308) - this node is a cross-community bridge._
- **What connects `prettier`, `eslint:recommended`, `plugin:react-hooks/recommended` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useLanguage` be split into smaller, more focused modules?**
  _Cohesion score 0.13067552602436322 - nodes in this community are weakly interconnected._
- **Why does `ApiService` connect `ApiService` to `useLanguage`, `ReportDetailsModal.tsx`, `services/api.ts`, `useAuth`, `SmartTargetingExactCapacity.tsx`, `CampaignCreationPage.tsx`, `SmartTargetingTestSamplingPreview.tsx`, `SegmentStep.tsx`, `usePlatformSettings.ts`, `SmartTargetingTagsTable.tsx`, `Card`, `services/api.ts`, `useCampaignTestMessage.ts`, `PaymentStep.tsx`, `AdminChargeWalletSection.tsx`, `ref_jest_globals`, `platformSettings/components/PlatformSettingsTable.tsx`, `campaignUtils.ts`, `agency.ts`, `.request`, `BundleActionDataSection.tsx`, `useLanguage.tsx`, `useDashboardPricingCalculation.ts`, `useAuth.tsx`, `apiService`, `reports/components/CampaignsTable.tsx`, `platformSettings.ts`, `useCampaignAudienceClickReportExport.ts`, `.autoSelectCampaignSmartTargetingTags`, `.calculateCampaignCost`, `.listBundleSmartTargetingTags`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `ApiService` be split into smaller, more focused modules?**
  _Cohesion score 0.09103840682788052 - nodes in this community are weakly interconnected._
- **Why does `useLanguage()` connect `useLanguage` to `Button`, `useAuth`, `segmentPriceFactors/AdminSegmentPriceFactorsPage.tsx`, `SmartTargetingExactCapacity.tsx`, `CampaignCreationPage.tsx`, `SmartTargetingTestSamplingPreview.tsx`, `signup/SignupPage.tsx`, `SegmentStep.tsx`, `BundleDetailPage.tsx`, `bundles/utils.ts`, `BundlesCopy`, `useAdminLoginFlow.ts`, `BundleTagEvaluationSection.tsx`, `SmartTargetingTagsTable.tsx`, `Card`, `ContentStep`, `PaymentStep.tsx`, `useAuth`, `AdminChargeWalletSection.tsx`, `campaignUtils.ts`, `BundleInfoSection.tsx`, `login/components/index.ts`, `App.tsx`, `adminCustomerManagement/AdminCustomerManagementPage.tsx`, `AdminCampaignsPage.tsx`, `useNavigation`, `useLanguage.tsx`, `AudienceGrade`, `login/index.tsx`, `PlatformSettingsPage.tsx`, `WalletPage.tsx`, `ResetPasswordPage.tsx`, `hooks/useBundles.ts`, `BaleTermsRoute.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `services/api.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05426356589147287 - nodes in this community are weakly interconnected._