export const settingsTranslations = {
  en: {
    settings: {
      title: 'Settings',
      subtitle: 'Configure platform settings and multimedia.',
      platformSectionTitle: 'Platforms',
      platformSelection: 'Platform',
      common: {
        loading: 'Loading...',
        notAvailable: 'N/A',
      },
      api: {
        listFailed: 'Failed to load platform settings',
        createFailed: 'Failed to create platform settings',
        uploadFailed: 'Failed to upload file',
        downloadFailed: 'Failed to download file',
        previewFailed: 'Failed to load preview',
      },
      platforms: {
        rubika: 'Rubika',
        bale: 'Bale',
        splus: 'Soroush Plus',
        sms: 'SMS',
      },
      table: {
        id: 'ID',
        name: 'Name',
        description: 'Description',
        website: 'Website',
        preview: 'Multimedia Preview',
        download: 'Download Profile Picture',
        downloading: 'Downloading...',
        downloadFailed: 'Failed to download multimedia',
        fallbackFileName: 'platform-file',
        businessLicense: 'Business License',
        status: 'Status',
        actions: 'Actions',
        edit: 'Edit',
        empty: 'No settings found.',
      },
      status: {
        initialized: 'Initialized',
        inProgress: 'In progress',
        active: 'Active',
        inactive: 'Inactive',
      },
      create: {
        title: 'Create New Platform Setting',
        name: 'Name',
        description: 'Description',
        descriptionHelp: 'Please enter the website address if available.',
        website: 'Website',
        upload: 'Upload multimedia',
        uploadHelp: 'JPG, PNG, GIF, WebP, MP4, MOV, WebM, MKV (max 100MB).',
        businessLicense: 'Business License',
        businessLicenseHelp: 'JPG, PNG, GIF, WebP, PDF (max 100MB).',
        remove: 'Remove',
        submit: 'Submit',
        terms: 'Bale terms',
        approvalRequired:
          'You must accept the Bale terms before creating Bale settings.',
        acceptTermsPrefix: 'I accept the',
        acceptTermsLink: 'Bale terms',
        acceptTermsPostfix: '',
        nameMaxReached: 'Maximum 255 characters reached.',
        descriptionMaxReached: 'Maximum 512 characters reached.',
        websiteMaxReached: 'Maximum 512 characters reached.',
        uploading: 'Uploading…',
        fileSelected: 'Selected',
        noFile: 'No file selected',
        successToast:
          'Your service has been registered successfully. Please wait for service approval. You can monitor your service status in the Status section until it changes to Active.',
        duplicateNameToast: 'This name already exists',
      },
      edit: {
        title: 'Edit Platform Setting',
        name: 'Name',
        description: 'Description',
        website: 'Website',
        businessLicense: 'Business License UUID',
        status: 'Status',
        platform: 'Platform',
        close: 'Close',
        note: 'Editing is view-only. Update API not available yet.',
      },
      baleTerms: {
        title: 'Bale Bot Creation Rules',
        back: 'Back',
        content: `Part One: Content Policy and Service Restrictions

1. Overall Responsibility: The user is personally and fully responsible for the content of all messages sent. The submitted content must comply with the current laws of the country, public morality, social order and cultural principles.

2. Service Restrictions: In order to maintain the security and quality of its services, the "Bale" platform has imposed restrictions on certain areas. Accordingly, using the features of this service, creating a bot or providing services to third parties in the following areas is prohibited:
- Financial and Investment: cryptocurrencies, any kind of financial signaling and analysis, portfolio management without a license, buying and selling gold, coins or currency and covering their price news, buying and selling bank loan points, and buying and selling any kind of real estate.
- Income-generating schemes and deceptive advertising: income packages, rapid wealth growth and selling illusions, sales consulting and business training, and advertising networks.
- Illegal items, tobacco and weapons: gambling and betting, narcotics, alcoholic beverages, smuggling of goods or humans, buying and selling weapons, and selling any kind of tobacco.
- Sexual and marital: any sexual content, pornography and prostitution, marital training, and selling underwear or marital accessories.
- Superstitions and marginal sciences: fortune-telling, spell-breaking, amulets, content related to hypnosis, mind reading and similar cases.
- Health, special services and other cases: traditional medicine, massage services, buying, selling or breeding algae, pets (including care training, pet food, etc.), and news websites or news agencies without an official verification badge.
- Political and communication content: political and electoral messages and support for parties, and including any link referring to other messengers or social networks.

Note: The above list is not definitive and is not limited to the items mentioned. The "Bale" messenger has the right, during the provision of the service, based on its own expert judgment or the announcement of regulatory authorities, to notify the user of new prohibited areas (through the panel, in writing or verbally). The user accepts to observe this policy and to stop providing services in those areas as soon as new restrictions are announced.`,
      },
      errorCodes: {
        INVALID_REQUEST: 'Invalid request',
        VALIDATION_ERROR: 'Validation failed',
        MULTIMEDIA_NOT_FOUND: 'Multimedia not found',
        BUSINESS_LICENSE_NOT_FOUND: 'Business license file not found',
        PLATFORM_SETTINGS_DUPLICATE_CHECK_FAILED:
          'Failed to check for duplicate name',
        PLATFORM_SETTINGS_NAME_ALREADY_EXISTS: 'This name already exists',
        MISSING_CUSTOMER_ID: 'Unauthorized',
        PLATFORM_SETTINGS_CREATE_FAILED: 'Failed to create platform settings',
        PLATFORM_SETTINGS_LIST_FAILED: 'Failed to load platform settings',
      },
      validation: {
        nameRequired: 'Name is required',
        descriptionRequired: 'Description is required',
        descriptionTooLong: 'Description must be at most 512 characters',
        multimediaRequired: 'Multimedia is required',
        websiteRequired: 'Website is required',
        websiteTooLong: 'Website must be at most 512 characters',
        businessLicenseRequired: 'Business license is required',
        nameTooLong: 'Name must be at most 255 characters',
        invalidFileType: 'Invalid file type',
        fileTooLarge: 'File is too large (max 100MB)',
        imageTooSmall: 'Image must be at least 512x512 pixels',
        notAuthenticated: 'Please log in again',
        networkError: 'Network error. Please try again.',
      },
    },
  },
  fa: {
    settings: {
      title: 'تنظیمات',
      subtitle: 'تنظیمات کانال و رسانه را مدیریت کنید.',
      platformSectionTitle: 'کانال‌ها',
      platformSelection: 'کانال',
      common: {
        loading: 'در حال بارگذاری...',
        notAvailable: 'ناموجود',
      },
      api: {
        listFailed: 'دریافت تنظیمات کانال ناموفق بود',
        createFailed: 'ثبت تنظیمات کانال ناموفق بود',
        uploadFailed: 'آپلود فایل ناموفق بود',
        downloadFailed: 'دانلود فایل ناموفق بود',
        previewFailed: 'بارگذاری پیش‌نمایش ناموفق بود',
      },
      platforms: {
        rubika: 'روبیکا',
        bale: 'بله',
        splus: 'سروش پلاس',
        sms: 'پیامک',
      },
      table: {
        id: 'ردیف',
        name: 'نام سرویس',
        description: 'بایو',
        website: 'وب‌سایت',
        preview: 'تصویر پروفایل',
        download: 'دانلود تصویر پروفایل',
        downloading: 'در حال دانلود...',
        downloadFailed: 'دانلود رسانه ناموفق بود',
        fallbackFileName: 'فایل-کانال',
        businessLicense: 'مجوز کسب‌وکار',
        status: 'وضعیت',
        actions: 'تغییرات',
        edit: 'ویرایش',
        empty: 'هیچ تنظیماتی یافت نشد.',
      },
      status: {
        initialized: 'ثبت اولیه',
        inProgress: 'در حال بررسی',
        active: 'فعال',
        inactive: 'غیر فعال',
      },
      create: {
        title: 'ایجاد سرویس جدید',
        name: 'نام سرویس',
        description: 'بایو',
        descriptionHelp: 'لطفا در صورت وجود نشانی وب‌سایت آن را وارد کنید.',
        website: 'وب‌سایت',
        upload: 'تصویر پروفایل',
        uploadHelp:
          'JPG, PNG, GIF, WebP, MP4, MOV, WebM, MKV (حداکثر ۱۰۰ مگابایت).',
        businessLicense: 'مجوز کسب‌وکار',
        businessLicenseHelp: 'JPG, PNG, GIF, WebP, PDF (حداکثر ۱۰۰ مگابایت).',
        remove: 'حذف',
        submit: 'ثبت',
        terms: 'قوانین بله',
        approvalRequired:
          'برای ایجاد تنظیمات بله، پذیرش قوانین بله الزامی است.',
        acceptTermsPrefix: 'با',
        acceptTermsLink: 'قوانین بله',
        acceptTermsPostfix: 'موافقم.',
        nameMaxReached: 'حداکثر ۲۵۵ کاراکتر تکمیل شد.',
        descriptionMaxReached: 'حداکثر ۵۱۲ کاراکتر تکمیل شد.',
        websiteMaxReached: 'حداکثر ۵۱۲ کاراکتر تکمیل شد.',
        uploading: 'در حال آپلود…',
        fileSelected: 'انتخاب شده',
        noFile: 'فایلی انتخاب نشده است',
        successToast:
          'سرویس شما با موفقیت ثبت شد. لطفا منتظر تایید سرویس بمانید. از قسمت وضعیت می‌توانید وضعیت سرویس خود را رصد نمایید تا به وضعیت فعال تغییر پیدا کند.',
        duplicateNameToast: 'این نام پیش از این وجود دارد',
      },
      edit: {
        title: 'ویرایش',
        name: 'نام سرویس',
        description: 'بایو',
        website: 'وب‌سایت',
        businessLicense: 'UUID مجوز کسب‌وکار',
        status: 'وضعیت',
        platform: 'کانال',
        close: 'بستن',
        note: 'ویرایش فعلاً فقط نمایشی است. API ویرایش در دسترس نیست.',
      },
      baleTerms: {
        title: 'قوانین ساخت بازوی بله',
        back: 'بازگشت',
        content: `بخش اول: خط‌مشی محتوایی و محدودیت‌های خدماتی

۱. مسئولیت کلی: کاربر شخصاً مسئولیت کامل محتوای تمامی پیام‌های ارسالی را بر عهده دارد. محتوای ارسالی باید با قوانین جاری کشور، اخلاق عمومی، نظم اجتماعی و اصول فرهنگی مطابقت داشته باشد.

۲. محدودیت‌های خدماتی: پلتفرم «بله» در راستای حفظ امنیت و کیفیت خدمات، محدودیت‌هایی را برای برخی حوزه‌های خاص در نظر گرفته است. بر این اساس، استفاده از امکانات این سرویس، ایجاد بازو یا ارائه خدمت به اشخاص ثالث در حوزه‌های زیر غیرمجاز است:
- مالی و سرمایه‌گذاری: ارزهای دیجیتال، هر نوع سیگنال‌دهی و تحلیل مالی، سبدگردانی بدون مجوز، خریدوفروش طلا، سکه یا ارز و پوشش اخبار قیمت آن‌ها، خریدوفروش امتیاز وام بانکی، و خریدوفروش هرگونه ملک.
- طرح‌های درآمدزایی و تبلیغات فریبنده: پکیج‌های کسب درآمد، رشد سریع ثروت و رؤیافروشی، مشاوره فروش و آموزش کسب‌وکار، و شبکه‌های تبلیغاتی.
- اقلام غیرقانونی، دخانیات و سلاح: قمار و شرط‌بندی، مواد مخدر، مشروبات الکلی، قاچاق کالا یا انسان، خریدوفروش اسلحه، و فروش هرگونه دخانیات.
- جنسی و زناشویی: هرگونه محتوای جنسی، هرزه‌نگاری و فحشا، آموزش‌های زناشویی، و فروش لباس‌زیر یا لوازم زناشویی.
- خرافات و علوم حاشیه‌ای: فال‌گیری، بخت‌گشایی، حرز، محتوای مرتبط با هیپنوتیزم، ذهن‌خوانی و موارد مشابه.
- سلامت، خدمات خاص و سایر موارد: طب سنتی، خدمات ماساژ، خرید، فروش یا پرورش جلبک، حیوانات خانگی (شامل آموزش نگهداری، غذای حیوانات و...)، و پایگاه‌های خبری یا خبرگزاری‌های فاقد تیک رسمی.
- محتوای سیاسی و ارتباطی: پیام‌های سیاسی، انتخاباتی و حمایت از احزاب، و درج هرگونه لینک ارجاع‌دهنده به سایر پیام‌رسان‌ها یا شبکه‌های اجتماعی.

تبصره: فهرست فوق قطعی و محدود به موارد ذکرشده نیست. پیام‌رسان «بله» این حق را دارد که در طول مدت ارائه سرویس، بنابر تشخیص تخصصی خود یا ابلاغ مراجع قانون‌گذار، حوزه‌های غیرمجاز جدیدی را (از طریق پنل، به‌صورت کتبی یا شفاهی) به کاربر اعلام نماید. کاربر می‌پذیرد که این خط‌مشی را رعایت نموده و به‌محض اعلام محدودیت‌های جدید، ارائه خدمات خود در آن حوزه‌ها را متوقف نماید.`,
      },
      errorCodes: {
        INVALID_REQUEST: 'درخواست نامعتبر است',
        VALIDATION_ERROR: 'اعتبارسنجی ناموفق بود',
        MULTIMEDIA_NOT_FOUND: 'رسانه یافت نشد',
        BUSINESS_LICENSE_NOT_FOUND: 'فایل مجوز کسب‌وکار یافت نشد',
        PLATFORM_SETTINGS_DUPLICATE_CHECK_FAILED:
          'بررسی تکراری بودن نام ناموفق بود',
        PLATFORM_SETTINGS_NAME_ALREADY_EXISTS: 'این نام پیش از این وجود دارد',
        MISSING_CUSTOMER_ID: 'دسترسی غیرمجاز',
        PLATFORM_SETTINGS_CREATE_FAILED: 'ثبت تنظیمات کانال ناموفق بود',
        PLATFORM_SETTINGS_LIST_FAILED: 'دریافت تنظیمات کانال ناموفق بود',
      },
      validation: {
        nameRequired: 'نام الزامی است',
        descriptionRequired: 'بایو الزامی است',
        descriptionTooLong: 'بایو باید حداکثر ۵۱۲ کاراکتر باشد',
        multimediaRequired: 'تصویر پروفایل الزامی است',
        websiteRequired: 'وب‌سایت الزامی است',
        websiteTooLong: 'وب‌سایت باید حداکثر ۵۱۲ کاراکتر باشد',
        businessLicenseRequired: 'مجوز کسب‌وکار الزامی است',
        nameTooLong: 'نام باید حداکثر ۲۵۵ کاراکتر باشد',
        invalidFileType: 'نوع فایل نامعتبر است',
        fileTooLarge: 'حجم فایل بیش از حد مجاز است (حداکثر ۱۰۰ مگابایت)',
        imageTooSmall: 'ابعاد تصویر باید حداقل ۵۱۲ در ۵۱۲ پیکسل باشد',
        notAuthenticated: 'لطفاً دوباره وارد شوید',
        networkError: 'خطای شبکه. لطفاً دوباره تلاش کنید.',
      },
    },
  },
} as const;
