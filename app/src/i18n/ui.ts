export interface UiCopy {
  common: {
    disclaimer: string;
  };
  errorBoundary: {
    title: string;
    desc: string;
    reloadBtn: string;
  };
  pwa: {
    updateAvailable: string;
    reloadBtn: string;
    dismissBtn: string;
  };
  a11y: {
    switchLanguage: string;
    primaryNav: string;
    showcaseNav: string;
    close: string;
    dialog: string;
    hexagramLines: string;
    holdYarrowAria: string;
    holdCoinsAria: string;
    coinInscribedAria: string;
    coinReverseAria: string;
  };
  nav: {
    overview: string;
    today: string;
    journal: string;
    cast: string;
    library: string;
    chart: string;
  };
  header: {
    journal: string;
    journalEntry: string;
    cast: string;
    reading: string;
    library: string;
    hexagram: string;
    chart: string;
    settings: string;
    privacy: string;
    terms: string;
    brand: string;
    goBack: string;
  };
  gate: {
    unavailable: string;
  };
  today: {
    todaysQi: string;
    leanInto: string;
    holdBack: string;
    rhythmTitle: string;
    rhythmFocus: string;
    viewFullReading: string;
    tideTitle: string;
    reflectionTitle: string;
    moonPhases: {
      newMoon: string;
      waxingCrescent: string;
      firstQuarter: string;
      waxingGibbous: string;
      fullMoon: string;
      waningGibbous: string;
      lastQuarter: string;
      waningCrescent: string;
    };
    echoDue: string;
    checkInReady: string;
    reflectCta: string;
    noEchoNote: string;
    askOracle: string;
    footerNote: string;
  };
  cast: {
    inProgress: string;
    resume: string;
    discard: string;
    methodCoins: string;
    methodYarrow: string;
    methodManual: string;
    askHeading: string;
    askSubtitle: string;
    placeholder: string;
    enterRitual: string;
    castWithoutQuestion: string;
    orPickMoment: string;
    lineOf6: string;
    startOver: string;
    shortHint: string;
    holdArmed: string;
    keepHolding: string;
    holdYarrow: string;
    holdCoins: string;
    manualTapHint: string;
    recordLine: string;
    coinInscribed: string;
    coinReverse: string;
    emergingHexagram: string;
    firstLineHint: string;
    linePrefix: string;
    hexagramLabel: string;
    tapToContinue: string;
    defaultOpenQuestion: string;
  };
  reading: {
    notFoundLabel: string;
    notFoundTitle: string;
    castNew: string;
    comingSoonBadge: string;
    comingSoonNote: string;
    actionAnchors: string;
    leanInto: string;
    stepBackFrom: string;
    reflect: string;
    shiftingLabel: string;
    replayShift: string;
    present: string;
    shiftingTo: string;
    trajectory: string;
    movingLine: string;
    movingLineNuance: string;
    whereLeads: string;
    staticLabel: string;
    staticTitle: string;
    staticDesc: string;
    easternRootsTitle: string;
    upperTrigram: string;
    lowerTrigram: string;
    judgmentLabel: string;
    imageLabel: string;
    movingClassicalLabel: string;
    lineWord: string;
    leggeNote: string;
    askFollowUp: string;
    savedInJournal: string;
    saveToJournal: string;
    setAnEcho: string;
    savedEchoScheduled: string;
    savedLocally: string;
    openInJournal: string;
    echoSheetTitle: string;
    echoSheetDesc: string;
    echo7Days: string;
    echo30Days: string;
    followUpTitlePrefix: string;
    followUpIntro: string;
    you: string;
    mirror: string;
    followUpPlaceholder: string;
    askBtn: string;
    followUpStop: string;
    followUpRetry: string;
    followUpError: string;
    followUpLimitNotice: string;
    followUpNewCastBtn: string;
    aiPanelLabel: string;
    aiPanelTitle: string;
    aiPanelSubtitle: string;
    aiGenerateBtn: string;
    aiRegenerateBtn: string;
    aiLiveBadge: string;
    aiLocalBadge: string;
    aiPromptIntro: string;
    aiByokBadge: string;
    aiByokToggleBtn: string;
    aiByokCloseBtn: string;
    schools: Record<'zhuxi' | 'najia' | 'meihua' | 'modern', { name: string; tag: string }>;
  };
  journal: {
    archiveLabel: string;
    title: string;
    patternLabel: string;
    patternSummary: (topCount: number, total: number, tag: string) => string;
    patternLockedBody: (tag: string) => string;
    echoDue: string;
    echoScheduled: string;
    echoLogged: string;
    staticTag: string;
    entryNotFoundLabel: string;
    entryNotFoundTitle: string;
    backToJournal: string;
    echoCheckInLabel: string;
    echoCheckInTitle: string;
    statusDue: string;
    statusDone: string;
    statusPending: string;
    decisionLabel: string;
    decisionPlaceholder: string;
    outcomeLabel: string;
    outcomePlaceholder: string;
    saveCheckIn: string;
    savedLocally: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCta: string;
    calendarLabel: string;
    calendarWeekdays: string[];
    calendarPrevMonth: string;
    calendarNextMonth: string;
    calendarClearFilter: string;
    calendarDaySummary: (dateKey: string, count: number) => string;
  };
  library: {
    referenceLabel: string;
    title: string;
    trigramLookup: string;
    upperLabel: string;
    lowerLabel: string;
    overConnector: (upper: string, lower: string) => string;
    openBtn: string;
    searchPlaceholder: string;
    notFoundLabel: string;
    notFoundTitle: string;
    backToLibrary: string;
    askOracle: string;
    curatedBadge: string;
  };
  chart: {
    subtitle: string;
    title: string;
    birthDate: string;
    birthTime: string;
    unknownTime: string;
    female: string;
    male: string;
    calculateBtn: string;
    baziLabel: string;
    dayMasterPrefix: string;
    fourPillars: string;
    threePillars: string;
    pillarLabels: Record<'Year' | 'Month' | 'Day' | 'Hour', string>;
    ziweiLabel: string;
    lifePalaceTitle: string;
    majorStars: string;
    bodyLabel: string;
    blueprintSection: string;
    blueprintTitle: string;
    blueprintPreviewText: string;
    emptyTitle: string;
    emptyDesc: string;
    compassAlt: string;
  };
  onboarding: {
    skip: string;
    brandBadge: string;
    step1Title: string;
    step1Desc: string;
    step2Label: string;
    step2Title: string;
    step2Desc: string;
    step3Label: string;
    step3Title: string;
    step3Desc: string;
    birthDate: string;
    birthTime: string;
    unknownTime: string;
    continueBtn: string;
    saveEnterBtn: string;
    enterBtn: string;
    heroAlt: string;
    topics: Array<{
      value: 'study_ai' | 'career' | 'relationship' | 'inner_calm';
      title: string;
      note: string;
    }>;
  };
  settings: {
    subtitle: string;
    title: string;
    languageLabel: string;
    langEn: string;
    langZh: string;
    castingMethodLabel: string;
    coinsLabel: string;
    coinsDetail: string;
    yarrowLabel: string;
    yarrowDetail: string;
    manualLabel: string;
    manualDetail: string;
    reducedMotionLabel: string;
    motionSystem: string;
    motionOn: string;
    motionOff: string;
    replayOnboarding: string;
    backupLabel: string;
    exportBtn: string;
    importBtn: string;
    exportDone: string;
    importSuccess: (added: number, updated: number, kept: number) => string;
    importInvalidJson: string;
    importInvalidSchema: string;
    importSheetTitle: string;
    importSheetDesc: (total: number, added: number, updated: number, kept: number) => string;
    importConfirmBtn: string;
    importCancelBtn: string;
    resetData: string;
    aiKeyLabel: string;
    aiKeySubtitle: string;
    aiKeyApiKeyLabel: string;
    aiKeyApiKeyPlaceholder: string;
    aiKeyBaseUrlLabel: string;
    aiKeyModelLabel: string;
    aiKeyShow: string;
    aiKeyHide: string;
    aiKeySaveBtn: string;
    aiKeyClearBtn: string;
    aiKeySaved: string;
    aiKeyCleared: string;
    aiKeyPrivacyNote: string;
  };
  showcase: {
    overline: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    beginCast: string;
    browseLibrary: string;
    beginNav: string;
    stageCaption: string;
    strip: Array<{ key: string; val: string }>;
  };
  legal: {
    updatedLabel: string;
    privacyLabel: string;
    privacyTitle: string;
    privacySections: Array<{ heading: string; body: string }>;
    termsLabel: string;
    termsTitle: string;
    termsSections: Array<{ heading: string; body: string }>;
  };
}

export const UI_COPY: Record<'en' | 'zh', UiCopy> = {
  en: {
    common: {
      disclaimer:
        'Yarrow is for self-reflection and does not constitute medical, legal, financial, or psychological advice.',
    },
    errorBoundary: {
      title: 'Something interrupted this view.',
      desc: 'Your local readings and journal remain safely stored on this device.',
      reloadBtn: 'Reload Yarrow',
    },
    pwa: {
      updateAvailable: 'A newer version of Yarrow is ready.',
      reloadBtn: 'Refresh',
      dismissBtn: 'Later',
    },
    a11y: {
      switchLanguage: 'Switch language',
      primaryNav: 'Primary navigation',
      showcaseNav: 'Showcase navigation',
      close: 'Close',
      dialog: 'Sheet',
      hexagramLines: 'Hexagram lines',
      holdYarrowAria: 'Hold yarrow stalks to divide and cast a line',
      holdCoinsAria: 'Hold to shake and cast bronze coins',
      coinInscribedAria: 'Inscribed coin face (2)',
      coinReverseAria: 'Reverse coin face (3)',
    },
    nav: {
      overview: 'Overview',
      today: 'Today',
      journal: 'Journal',
      cast: 'Cast',
      library: 'Library',
      chart: 'Chart',
    },
    header: {
      journal: 'Journal',
      journalEntry: 'Journal Entry',
      cast: 'Cast',
      reading: 'Reading',
      library: 'Library',
      hexagram: 'Hexagram',
      chart: 'Chart',
      settings: 'Settings',
      privacy: 'Privacy',
      terms: 'Terms',
      brand: 'Yarrow',
      goBack: 'Go back',
    },
    gate: {
      unavailable: 'This section is currently unavailable.',
    },
    today: {
      todaysQi: 'Today’s Qi',
      leanInto: 'Lean into',
      holdBack: 'Hold back',
      rhythmTitle: 'Today’s Rhythm',
      rhythmFocus: 'Focus',
      viewFullReading: 'View full reading',
      tideTitle: 'Tide',
      reflectionTitle: 'Reflection',
      moonPhases: {
        newMoon: 'New Moon',
        waxingCrescent: 'Waxing Crescent',
        firstQuarter: 'First Quarter',
        waxingGibbous: 'Waxing Gibbous',
        fullMoon: 'Full Moon',
        waningGibbous: 'Waning Gibbous',
        lastQuarter: 'Last Quarter',
        waningCrescent: 'Waning Crescent',
      },
      echoDue: 'Echo Due',
      checkInReady: 'Check-in ready',
      reflectCta: 'Reflect →',
      noEchoNote: 'No Echo check-ins due today. Casts scheduled for 7 or 30 days will surface here.',
      askOracle: 'Ask the Oracle',
      footerNote: 'Deterministic casting · Private on this device',
    },
    cast: {
      inProgress: 'In Progress',
      resume: 'Resume',
      discard: 'Discard',
      methodCoins: 'Method · Three Coins',
      methodYarrow: 'Method · Yarrow Stalks',
      methodManual: 'Method · Manual Entry',
      askHeading: 'Frame Your Question',
      askSubtitle: 'Phrase what is actually on your mind—about timing, friction, or where to place your energy.',
      placeholder: 'Ask an open question — about change, choice, direction',
      enterRitual: 'Enter the Ritual',
      castWithoutQuestion: 'Cast without a question',
      orPickMoment: 'Or Pick a Moment',
      lineOf6: 'Line',
      startOver: 'Start over',
      shortHint: 'Hold to shake (at least 600ms)',
      holdArmed: 'Release to cast',
      keepHolding: 'Keep holding…',
      holdYarrow: 'Hold stalks to divide',
      holdCoins: 'Hold to shake',
      manualTapHint: 'Tap each coin to flip its face',
      recordLine: 'Record This Line',
      coinInscribed: 'Inscribed (2)',
      coinReverse: 'Reverse (3)',
      emergingHexagram: 'Emerging Hexagram',
      firstLineHint: 'First line rests at the base',
      linePrefix: 'Line',
      hexagramLabel: 'Hexagram',
      tapToContinue: 'Tap anywhere to continue',
      defaultOpenQuestion: 'Open reflection — what needs my attention now?',
    },
    reading: {
      notFoundLabel: 'Reading Not Found',
      notFoundTitle: 'This session has expired or was cleared.',
      castNew: 'Cast a New Hexagram',
      comingSoonBadge: 'Full modern reading coming soon',
      comingSoonNote: 'Full modern reading coming soon. Open Eastern Roots below for the classical text and Legge translation.',
      actionAnchors: 'Action Anchors',
      leanInto: 'Lean into',
      stepBackFrom: 'Step back from',
      reflect: 'Reflect',
      shiftingLabel: 'Present → Shifting To',
      replayShift: 'Replay shift',
      present: 'Present',
      shiftingTo: 'Shifting To',
      trajectory: 'Trajectory: ',
      movingLine: 'Moving Line',
      movingLineNuance: 'Nuance',
      whereLeads: 'Leads',
      staticLabel: 'No Moving Lines · Static Hexagram',
      staticTitle: 'Stable situation — deepen where you stand.',
      staticDesc: 'No lines are turning into a second hexagram. Focus on mastering the posture of',
      easternRootsTitle: 'Eastern Roots',
      upperTrigram: 'Upper Trigram',
      lowerTrigram: 'Lower Trigram',
      judgmentLabel: 'Judgment · 卦辭',
      imageLabel: 'Great Image · 大象',
      movingClassicalLabel: 'Moving Line Classical Text',
      lineWord: 'Line',
      leggeNote: 'Classical English text: James Legge (1882), Sacred Books of the East Vol. 16 (Public Domain).',
      askFollowUp: 'Ask a Follow-up',
      savedInJournal: 'Saved in Journal',
      saveToJournal: 'Save to Journal',
      setAnEcho: 'Set an Echo',
      savedEchoScheduled: 'Saved · Echo scheduled',
      savedLocally: 'Saved locally',
      openInJournal: 'Open in Journal',
      echoSheetTitle: 'Schedule an Echo Check-in',
      echoSheetDesc: 'Save this reading to your Journal and set a calm reminder to log what you decided and how it unfolded.',
      echo7Days: 'Echo in 7 Days',
      echo30Days: 'Echo in 30 Days',
      followUpTitlePrefix: 'Follow-up',
      followUpIntro:
        'Select a focus below or ask directly — replies judge fairly according to the canonical texts and selected school rules.',
      you: 'You',
      mirror: 'Mirror',
      followUpPlaceholder: 'Ask a follow-up...',
      askBtn: 'Ask',
      followUpStop: 'Stop',
      followUpRetry: 'Retry',
      followUpError: 'Could not complete the reply. Please try again.',
      followUpLimitNotice:
        'This reflection session has reached its 10-turn limit. Start a new cast to explore a fresh question.',
      followUpNewCastBtn: 'Start a New Cast',
      aiPanelLabel: 'AI Interpretation',
      aiPanelTitle: 'Choose a Lens & Interpret',
      aiPanelSubtitle:
        'Select a classical or modern rule system for a fair, text-grounded judgment without hedging.',
      aiGenerateBtn: 'Generate AI Reading',
      aiRegenerateBtn: 'Regenerate',
      aiLiveBadge: 'Live AI',
      aiLocalBadge: 'Offline Canonical Synthesis',
      aiPromptIntro:
        'Tap a school above to inspect its classical rule frame, then generate a reading or open follow-up questions.',
      aiByokBadge: 'Your API Key',
      aiByokToggleBtn: 'Configure My API Key',
      aiByokCloseBtn: 'Hide API Settings',
      schools: {
        zhuxi: { name: 'Zhu Xi Method', tag: '0–6 line rules' },
        najia: { name: 'Jing Fang Na Jia', tag: 'Stem & trigrams' },
        meihua: { name: 'Meihua Yi Shu', tag: 'Ti–Yong elements' },
        modern: { name: 'Modern Mirror', tag: 'Action & timing' },
      },
    },
    journal: {
      archiveLabel: 'Reflection Archive',
      title: 'Journal',
      patternLabel: '30-Day Pattern',
      patternSummary: (topCount, total, tag) =>
        `Your last 30 days: ${topCount} of ${total} casts leaned “${tag}”.`,
      patternLockedBody: (tag) =>
        `Repeated “${tag}” readings tend to appear right before you consolidate scattered commitments. Look back at your due Echo entries before starting a new push.`,
      echoDue: 'Echo Due',
      echoScheduled: 'Echo Scheduled',
      echoLogged: 'Echo Logged',
      staticTag: 'Static',
      entryNotFoundLabel: 'Entry Not Found',
      entryNotFoundTitle: 'No matching journal entry.',
      backToJournal: 'Back to Journal',
      echoCheckInLabel: 'Echo Check-in',
      echoCheckInTitle: 'Revisit What Shifted',
      statusDue: 'Due',
      statusDone: 'Logged',
      statusPending: 'Scheduled',
      decisionLabel: 'What did you decide?',
      decisionPlaceholder: 'Note the choice or small boundary you acted on...',
      outcomeLabel: 'How did it unfold?',
      outcomePlaceholder: 'Capture what surprised you or stayed steady...',
      saveCheckIn: 'Save Check-in',
      savedLocally: 'Saved locally',
      emptyTitle: 'Your mirror starts blank',
      emptyDesc: 'Readings you save—and Echo check-ins you schedule for 7 or 30 days—appear here.',
      emptyCta: 'Start Your First Cast',
      calendarLabel: 'Hexagram Calendar',
      calendarWeekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      calendarPrevMonth: 'Previous month',
      calendarNextMonth: 'Next month',
      calendarClearFilter: 'Show all',
      calendarDaySummary: (dateKey, count) => `${dateKey} · ${count} cast(s)`,
    },
    library: {
      referenceLabel: 'Reference',
      title: '64 Hexagrams',
      trigramLookup: 'Trigram Lookup',
      upperLabel: 'Upper (Above)',
      lowerLabel: 'Lower (Below)',
      overConnector: (upper, lower) => `${upper} over ${lower}`,
      openBtn: 'Open',
      searchPlaceholder: 'Filter by #number, pinyin, title, or 卦名...',
      notFoundLabel: 'Hexagram Not Found',
      notFoundTitle: 'Select a hexagram from 1 to 64.',
      backToLibrary: 'Back to Library',
      askOracle: 'Ask the Oracle',
      curatedBadge: 'Curated',
    },
    chart: {
      subtitle: 'BaZi · Zi Wei',
      title: 'Natal Blueprint',
      birthDate: 'Birth Date',
      birthTime: 'Birth Time',
      unknownTime: 'I don’t know my birth time',
      female: 'female',
      male: 'male',
      calculateBtn: 'Calculate Blueprint',
      baziLabel: 'BaZi · tyme4ts',
      dayMasterPrefix: 'Day Master',
      fourPillars: '4 Pillars',
      threePillars: '3 Pillars',
      pillarLabels: {
        Year: 'Year',
        Month: 'Month',
        Day: 'Day',
        Hour: 'Hour',
      },
      ziweiLabel: 'Zi Wei Dou Shu · iztro',
      lifePalaceTitle: 'Life Palace Archetype',
      majorStars: 'Major Stars',
      bodyLabel: 'Body',
      blueprintSection: 'Annual & Decadal Rhythm',
      blueprintTitle: 'Full Blueprint Report',
      blueprintPreviewText:
        'Your Day Master thrives through intentional pacing in high-pressure seasons: clarify boundaries early and let durable allies carry long-horizon weight.',
      emptyTitle: 'Enter your birth date above',
      emptyDesc:
        'All calculations run locally on your device to map your Four Pillars (BaZi) Day Master and Zi Wei Life Palace.',
      compassAlt: 'Minimalist five-element compass diagram',
    },
    onboarding: {
      skip: 'Skip',
      brandBadge: 'Yarrow · Modern I Ching',
      step1Title: 'A calm mirror for uncertain times.',
      step1Desc:
        'No fatalistic predictions. Cast with bronze coins or yarrow stalks, see how your situation shifts, and revisit choices with clear hindsight.',
      step2Label: 'Step 2 of 3',
      step2Title: 'What weighs on your mind most?',
      step2Desc: 'We will prioritize matching prompts when you open Cast.',
      step3Label: 'Optional · Step 3 of 3',
      step3Title: 'Your Elemental Baseline',
      step3Desc: 'Stored only on your device for Four Pillars (BaZi) & Zi Wei natal context in Chart.',
      birthDate: 'Birth Date',
      birthTime: 'Birth Time',
      unknownTime: 'I don’t know my birth time',
      continueBtn: 'Continue',
      saveEnterBtn: 'Save & Enter Today',
      enterBtn: 'Enter Today',
      heroAlt: 'Minimalist concentric ink circle',
      topics: [
        {
          value: 'study_ai',
          title: 'Study & AI Shifts',
          note: 'Job freezes, learning paths, navigating fast-moving change',
        },
        {
          value: 'career',
          title: 'Career & Transitions',
          note: 'Leaving a role, mid-career pivots, timing tough conversations',
        },
        {
          value: 'relationship',
          title: 'Relationships & Boundaries',
          note: 'Distance, closeness, deciding when to speak or step back',
        },
        {
          value: 'inner_calm',
          title: 'Inner Calm & Sleep',
          note: 'Overthinking at night, emotional grounding, slowing down',
        },
      ],
    },
    settings: {
      subtitle: 'Preferences',
      title: 'Settings',
      languageLabel: 'Language / 语言',
      langEn: 'English',
      langZh: '简体中文',
      castingMethodLabel: 'Casting Method',
      coinsLabel: 'Three Coins (Default)',
      coinsDetail: '6: 1/8 · 7: 3/8 · 8: 3/8 · 9: 1/8',
      yarrowLabel: 'Yarrow Stalks (Dayan)',
      yarrowDetail: '6: 1/16 · 7: 5/16 · 8: 7/16 · 9: 3/16',
      manualLabel: 'Manual Entry',
      manualDetail: 'Enter physical coin or stalk lines',
      reducedMotionLabel: 'Reduced Motion',
      motionSystem: 'System',
      motionOn: 'On',
      motionOff: 'Off',
      replayOnboarding: 'Replay Onboarding',
      backupLabel: 'Local Backup',
      exportBtn: 'Export Data (JSON)',
      importBtn: 'Import Data',
      exportDone: 'Journal exported as JSON.',
      importSuccess: (added, updated, kept) =>
        `Imported: ${added} added, ${updated} updated, ${kept} kept.`,
      importInvalidJson: 'Could not parse file as valid JSON.',
      importInvalidSchema: 'This file is not a valid Yarrow journal backup.',
      importSheetTitle: 'Confirm Journal Import',
      importSheetDesc: (total, added, updated, kept) =>
        `Found ${total} record(s): ${added} new will be added, ${updated} newer will update existing entries, and ${kept} existing newer/identical entries will be kept.`,
      importConfirmBtn: 'Confirm Import',
      importCancelBtn: 'Cancel',
      resetData: 'Reset Local Data',
      aiKeyLabel: 'AI Model · Own API Key (BYOK)',
      aiKeySubtitle: 'Connect DeepSeek, OpenAI, OpenRouter, or any OpenAI-compatible API directly from your browser.',
      aiKeyApiKeyLabel: 'API Key',
      aiKeyApiKeyPlaceholder: 'sk-...',
      aiKeyBaseUrlLabel: 'Base URL',
      aiKeyModelLabel: 'Model',
      aiKeyShow: 'Show',
      aiKeyHide: 'Hide',
      aiKeySaveBtn: 'Save Key',
      aiKeyClearBtn: 'Clear',
      aiKeySaved: 'API key saved locally in browser storage.',
      aiKeyCleared: 'Saved API key removed.',
      aiKeyPrivacyNote:
        'Stored solely in browser localStorage (excluded from JSON backups) and sent directly to your configured API endpoint.',
    },
    showcase: {
      overline: 'BOOK OF CHANGES · MODERN MIRROR',
      titleLine1: 'A calm mirror',
      titleLine2: 'for uncertain times.',
      subtitle:
        'Cast three bronze coins, trace a single moving line, and return when time has answered.',
      beginCast: 'Begin a Cast',
      browseLibrary: 'Browse 64 Hexagrams',
      beginNav: 'Begin',
      stageCaption: '49 革 · Deliberate Transformation · Line 3',
      strip: [
        { key: '01 · RITUAL', val: 'Three bronze coins' },
        { key: '02 · MIRROR', val: '64 hexagrams · EN / 中文' },
        { key: '03 · ECHO', val: 'Return in 7 or 30 days' },
      ],
    },
    legal: {
      updatedLabel: 'Last updated · Dec 2026',
      privacyLabel: 'Privacy Policy',
      privacyTitle: 'Your Mirror Stays Local',
      privacySections: [
        {
          heading: '1. Local-First Storage',
          body: 'By default, all readings, journal entries, Echo check-ins, preferences, and optional birth profile data are stored solely on your own device using browser local storage. No account registration is required, and you can export or erase your data at any time from Settings.',
        },
        {
          heading: '2. AI Follow-up Conversations',
          body: 'When live AI follow-up is enabled via a hosted proxy or when you provide your own API key (BYOK), your question text and relevant hexagram context are sent to the configured third-party model provider (default DeepSeek) solely to generate your reply. User-supplied API keys remain strictly in your browser localStorage, are excluded from JSON backups, and are sent directly from your browser to your configured provider. In offline or local mock mode, nothing leaves your device.',
        },
        {
          heading: '3. Cookie-Free Analytics',
          body: 'If analytics are enabled on a hosted deployment, Yarrow uses privacy-first, cookie-free analytics (Plausible) that records aggregate interaction counts without setting cookies, fingerprinting browsers, or collecting personal data.',
        },
      ],
      termsLabel: 'Terms of Use',
      termsTitle: 'Calm Reflection Terms',
      termsSections: [
        {
          heading: '1. Reflective Purpose Only',
          body: 'Yarrow draws from the classical I Ching (Book of Changes) and traditional Chinese calendar traditions as a mirror for personal reflection and decision clarity. It is not a substitute for professional medical, legal, financial, or psychological advice.',
        },
        {
          heading: '2. Local Data & Backups',
          body: 'Because your journal is stored locally on your device by default, clearing browser site data permanently removes unexported records. Please use the JSON export tool in Settings if you wish to keep periodic backups.',
        },
        {
          heading: '3. Fair & Calm Use',
          body: 'Automated scraping, abuse, or excessive automated requests to hosted AI proxy endpoints may be rate-limited or blocked to preserve reliable access for all readers.',
        },
      ],
    },
  },

  zh: {
    common: {
      disclaimer: 'Yarrow 用于自我反思，不构成医疗、法律、财务或心理专业建议。',
    },
    errorBoundary: {
      title: '页面渲染遇到了一点意外',
      desc: '你的本地记录与手记均安全保存在设备中，可以点击下方按钮重新加载。',
      reloadBtn: '重新加载',
    },
    pwa: {
      updateAvailable: 'Yarrow 有新版本可用。',
      reloadBtn: '立即刷新',
      dismissBtn: '稍后',
    },
    a11y: {
      switchLanguage: '切换语言',
      primaryNav: '主导航',
      showcaseNav: '概览导航',
      close: '关闭',
      dialog: '弹窗',
      hexagramLines: '卦象爻线',
      holdYarrowAria: '按住蓍草分堆并成一爻',
      holdCoinsAria: '按住摇动并抛落三枚铜钱',
      coinInscribedAria: '铜钱有字面（数值 2）',
      coinReverseAria: '铜钱背面（数值 3）',
    },
    nav: {
      overview: '概览',
      today: '今日',
      journal: '手记',
      cast: '起卦',
      library: '卦典',
      chart: '命盘',
    },
    header: {
      journal: '手记',
      journalEntry: '手记详情',
      cast: '起卦',
      reading: '解卦',
      library: '卦典',
      hexagram: '卦象详情',
      chart: '命盘',
      settings: '设置',
      privacy: '隐私政策',
      terms: '使用条款',
      brand: 'Yarrow',
      goBack: '返回',
    },
    gate: {
      unavailable: '该功能模块暂未开放。',
    },
    today: {
      todaysQi: '今日势能',
      leanInto: '今日宜进',
      holdBack: '今日宜守',
      rhythmTitle: '今日之卦',
      rhythmFocus: '宜专注',
      viewFullReading: '查看完整解读',
      tideTitle: '月相',
      reflectionTitle: '今日一问',
      moonPhases: {
        newMoon: '新月',
        waxingCrescent: '娥眉月',
        firstQuarter: '上弦月',
        waxingGibbous: '盈凸月',
        fullMoon: '满月',
        waningGibbous: '亏凸月',
        lastQuarter: '下弦月',
        waningCrescent: '残月',
      },
      echoDue: 'Echo 到期',
      checkInReady: '可回访记录',
      reflectCta: '去复盘 →',
      noEchoNote: '今日暂无到期的 Echo 回访。保存卦象并设定 7 天或 30 天提醒后，会在这里出现。',
      askOracle: '遇事起一卦',
      footerNote: '确定性算法起卦 · 仅保存于本地设备',
    },
    cast: {
      inProgress: '进行中',
      resume: '继续起卦',
      discard: '放弃',
      methodCoins: '铜钱摇卦（默认）',
      methodYarrow: '大衍筮法（蓍草）',
      methodManual: '手动录入爻象',
      askHeading: '定念提问',
      askSubtitle: '写下真正困扰你的具体抉择、卡点或方向，不用追求宏大。',
      placeholder: '输入一个开放式问题——关于变化、取舍或节奏',
      enterRitual: '进入起卦仪式',
      castWithoutQuestion: '不写问题，静心直接起卦',
      orPickMoment: '或选择常见困扰场景',
      lineOf6: '第',
      startOver: '重新开始',
      shortHint: '请长按至少 600ms 摇动',
      holdArmed: '松手落卦',
      keepHolding: '继续按住…',
      holdYarrow: '按住蓍草分堆',
      holdCoins: '按住摇动',
      manualTapHint: '轻点每枚铜钱切换正反面',
      recordLine: '记录此爻',
      coinInscribed: '有字面 (2)',
      coinReverse: '背面 (3)',
      emergingHexagram: '逐爻成卦',
      firstLineHint: '初爻自最下方画起',
      linePrefix: '第',
      hexagramLabel: '第',
      tapToContinue: '轻点任意处直接查看解读',
      defaultOpenQuestion: '静心一问——当下最值得我留意的是什么？',
    },
    reading: {
      notFoundLabel: '未找到记录',
      notFoundTitle: '该次起卦会话已过期或已被清空。',
      castNew: '重新起一卦',
      comingSoonBadge: '完整现代精解敬请期待',
      comingSoonNote: '该卦暂提供一句话导读；下方可展开「东方源流」查看《周易》原文与 James Legge 经典英译。',
      actionAnchors: '行动锚点',
      leanInto: '宜顺势推进',
      stepBackFrom: '宜暂缓抽身',
      reflect: '自省一问',
      shiftingLabel: '本卦 → 变卦趋势',
      replayShift: '重播变卦',
      present: '当下局势',
      shiftingTo: '正在转向',
      trajectory: '演化方向：',
      movingLine: '动爻 · 第',
      movingLineNuance: '深层拆解',
      whereLeads: '变卦去向',
      staticLabel: '无动爻 · 静卦',
      staticTitle: '局势暂稳——在你所在的位置深耕。',
      staticDesc: '本卦没有动爻变化，无需急于转向，专注修好当下这一卦的功课：',
      easternRootsTitle: '东方源流（原文与典籍）',
      upperTrigram: '上卦（外象）',
      lowerTrigram: '下卦（内象）',
      judgmentLabel: '卦辭 · Judgment',
      imageLabel: '大象 · Great Image',
      movingClassicalLabel: '动爻爻辞原文',
      lineWord: '第',
      leggeNote: '古典英文参考：James Legge (1882), Sacred Books of the East Vol. 16（公有领域）。',
      askFollowUp: '结合处境 AI 追问',
      savedInJournal: '已存入复盘手记',
      saveToJournal: '保存到手记',
      setAnEcho: '设定 Echo 回访',
      savedEchoScheduled: '已保存 · 回访提醒已排期',
      savedLocally: '已保存于本地',
      openInJournal: '在手记中查看',
      echoSheetTitle: '设定 Echo 复盘回访',
      echoSheetDesc: '将本次卦象存入「手记」，并在 7 天或 30 天后提醒自己回来记录“当时怎么选、后来怎么样”。',
      echo7Days: '7 天后回访',
      echo30Days: '30 天后回访',
      followUpTitlePrefix: '情境追问',
      followUpIntro: '选择下方焦点或直接提问；回答将严格依据典籍条例公平直断利弊。',
      you: '你',
      mirror: 'Mirror',
      followUpPlaceholder: '输入你的追问...',
      askBtn: '提问',
      followUpStop: '停止',
      followUpRetry: '重试',
      followUpError: '回复生成中断，请稍后重试。',
      followUpLimitNotice: '本次追问已达 10 轮上限，如需继续探讨，请开启新的起卦提问。',
      followUpNewCastBtn: '开启新问题',
      aiPanelLabel: 'AI 解卦',
      aiPanelTitle: '选择流派 · 深化解卦',
      aiPanelSubtitle: '选定传统典籍或现代条例后，将依规公平直断得失与趋避，不做模棱两可的敷衍。',
      aiGenerateBtn: '按此法生成 AI 解卦',
      aiRegenerateBtn: '重新推演',
      aiLiveBadge: '在线 AI 实时生成',
      aiLocalBadge: '本地典籍规则直断',
      aiPromptIntro: '上方可实时切换流派查看推演规则，点击下方按钮生成该流派完整解卦。',
      aiByokBadge: '自有 API Key',
      aiByokToggleBtn: '配置我的 API Key',
      aiByokCloseBtn: '收起 API 设置',
      schools: {
        zhuxi: { name: '朱熹筮法', tag: '传统断爻' },
        najia: { name: '京房纳甲', tag: '日辰五行' },
        meihua: { name: '梅花易数', tag: '体用生克' },
        modern: { name: '现代理性', tag: '行动与边界' },
      },
    },
    journal: {
      archiveLabel: '决策与情绪档案',
      title: '复盘手记',
      patternLabel: '近 30 天节奏统计',
      patternSummary: (topCount, total, tag) =>
        `近 30 天共起卦 ${total} 次，其中 ${topCount} 次倾向「${tag}」。`,
      patternLockedBody: (tag) =>
        `当你频繁抽到「${tag}」时，往往处于外在节奏换挡前夕。开启新一轮冲刺前，先回看几条到期的 Echo 记录往往能看清盲区。`,
      echoDue: 'Echo 到期',
      echoScheduled: '已设回访',
      echoLogged: '已复盘',
      staticTag: '静卦',
      entryNotFoundLabel: '未找到记录',
      entryNotFoundTitle: '没有找到对应的手记条目。',
      backToJournal: '返回手记列表',
      echoCheckInLabel: 'Echo 回访打卡',
      echoCheckInTitle: '回看事情后来的走向',
      statusDue: '待回访',
      statusDone: '已完成',
      statusPending: '待到期',
      decisionLabel: '当时你做了什么决定？',
      decisionPlaceholder: '记录你实际采取的选择、沟通或设下的边界...',
      outcomeLabel: '后来事情怎么发展？',
      outcomePlaceholder: '写下超出预期的部分，或保持稳定的部分...',
      saveCheckIn: '保存回访记录',
      savedLocally: '已保存至本地',
      emptyTitle: '手记尚为空白',
      emptyDesc: '你保存的每一次起卦，以及设定的 7 天或 30 天 Echo 回访，都会静静留在这里。',
      emptyCta: '开始第一次起卦',
      calendarLabel: '日历卦象图',
      calendarWeekdays: ['日', '一', '二', '三', '四', '五', '六'],
      calendarPrevMonth: '上个月',
      calendarNextMonth: '下个月',
      calendarClearFilter: '查看全部',
      calendarDaySummary: (dateKey, count) => `${dateKey} · 当日 ${count} 条记录`,
    },
    library: {
      referenceLabel: '典籍索引',
      title: '六十四卦',
      trigramLookup: '按上下卦查询',
      upperLabel: '上卦（天/外）',
      lowerLabel: '下卦（地/内）',
      overConnector: (upper, lower) => `上${upper}下${lower}`,
      openBtn: '查看此卦',
      searchPlaceholder: '输入卦序、拼音、英文或汉字卦名筛选...',
      notFoundLabel: '未找到该卦',
      notFoundTitle: '请选择 1 至 64 号卦象。',
      backToLibrary: '返回 64 卦',
      askOracle: '带问题去起卦',
      curatedBadge: '已精写',
    },
    chart: {
      subtitle: '八字 · 紫微扩展',
      title: '本命五行图谱',
      birthDate: '出生日期',
      birthTime: '出生时间',
      unknownTime: '我不知道具体出生时辰',
      female: '女',
      male: '男',
      calculateBtn: '排盘计算',
      baziLabel: '八字四柱 · tyme4ts',
      dayMasterPrefix: '日主',
      fourPillars: '四柱完整',
      threePillars: '三柱（无时辰）',
      pillarLabels: {
        Year: '年柱',
        Month: '月柱',
        Day: '日柱',
        Hour: '时柱',
      },
      ziweiLabel: '紫微斗数 · iztro',
      lifePalaceTitle: '命宫主星原型',
      majorStars: '主星',
      bodyLabel: '身宫',
      blueprintSection: '流年与大运节奏',
      blueprintTitle: '完整本命蓝图报告',
      blueprintPreviewText:
        '你的日主在节奏偏紧的年份尤其需要主动留白：尽早对齐边界，把长周期的重担交给可靠的同盟一起承担。',
      emptyTitle: '填写出生日期以生成本地命盘',
      emptyDesc: '所有历法与排盘计算均在本机完成，用于查看八字日主五行与紫微命宫主星。',
      compassAlt: '极简五行天干地支罗盘插图',
    },
    onboarding: {
      skip: '跳过',
      brandBadge: 'Yarrow · 现代易经镜子',
      step1Title: '给不确定时代的一面理性镜子。',
      step1Desc:
        '不讲宿命恐吓。用铜钱或蓍草静心起一卦，看清局势如何流变，再用 Echo 回访沉淀自己的判断力。',
      step2Label: '第 2 / 3 步',
      step2Title: '近期最牵动你心绪的是哪件事？',
      step2Desc: '进入起卦页时，我们会把对应场景优先排在前面。',
      step3Label: '可选 · 第 3 / 3 步',
      step3Title: '设置你的出生历法基线',
      step3Desc: '仅存在本地设备，用于「命盘」页计算八字日主与紫微命宫。',
      birthDate: '出生日期',
      birthTime: '出生时间',
      unknownTime: '不知道出生时辰',
      continueBtn: '继续',
      saveEnterBtn: '保存并进入今日势能',
      enterBtn: '进入今日势能',
      heroAlt: '极简同心圆水墨印痕插图',
      topics: [
        {
          value: 'study_ai',
          title: '学业与 AI 浪潮转型',
          note: '求职寒冬、专业/技能取舍、应对快速变化',
        },
        {
          value: 'career',
          title: '职场与跳槽拐点',
          note: '去留抉择、平台期突破、把握谈话时机',
        },
        {
          value: 'relationship',
          title: '关系与边界拉扯',
          note: '亲密关系疏离、沟通分寸、进退拿捏',
        },
        {
          value: 'inner_calm',
          title: '情绪内耗与夜间安眠',
          note: '深夜反复思虑、失控焦虑、找回身心定力',
        },
      ],
    },
    settings: {
      subtitle: '偏好配置',
      title: '设置',
      languageLabel: '界面语言 / Language',
      langEn: 'English',
      langZh: '简体中文',
      castingMethodLabel: '起卦方式',
      coinsLabel: '三枚铜钱法（默认）',
      coinsDetail: '概率 6: 1/8 · 7: 3/8 · 8: 3/8 · 9: 1/8',
      yarrowLabel: '大衍筮法（蓍草分堆）',
      yarrowDetail: '概率 6: 1/16 · 7: 5/16 · 8: 7/16 · 9: 3/16',
      manualLabel: '手动输入爻象',
      manualDetail: '录入线下实物起卦结果',
      reducedMotionLabel: '减弱动效',
      motionSystem: '跟随系统',
      motionOn: '开启',
      motionOff: '关闭',
      replayOnboarding: '重看引导页',
      backupLabel: '本地数据备份',
      exportBtn: '导出数据（JSON）',
      importBtn: '导入数据',
      exportDone: '已导出 JSON 手记备份。',
      importSuccess: (added, updated, kept) =>
        `导入完成：新增 ${added} 条，更新 ${updated} 条，保留现有 ${kept} 条。`,
      importInvalidJson: '无法解析该文件为有效的 JSON。',
      importInvalidSchema: '该文件不符合 Yarrow 手记备份格式。',
      importSheetTitle: '确认导入手记数据',
      importSheetDesc: (total, added, updated, kept) =>
        `共读取到 ${total} 条记录：将新增 ${added} 条、以较新记录覆盖 ${updated} 条，保留本地已有较新或相同记录 ${kept} 条。`,
      importConfirmBtn: '确认导入',
      importCancelBtn: '取消',
      resetData: '重置全部本地数据',
      aiKeyLabel: 'AI 接口配置 · 自有 API Key',
      aiKeySubtitle: '可填入你自己的 DeepSeek / OpenAI / OpenRouter / 硅基流动等 OpenAI 兼容接口密钥。',
      aiKeyApiKeyLabel: 'API Key',
      aiKeyApiKeyPlaceholder: 'sk-...',
      aiKeyBaseUrlLabel: '接口地址（Base URL）',
      aiKeyModelLabel: '模型名称（Model）',
      aiKeyShow: '显示',
      aiKeyHide: '隐藏',
      aiKeySaveBtn: '保存配置',
      aiKeyClearBtn: '清除',
      aiKeySaved: '已将 API Key 保存在当前浏览器本地。',
      aiKeyCleared: '已清除本地保存的 API Key。',
      aiKeyPrivacyNote: '密钥仅存储在浏览器 localStorage 中，不写入 JSON 手记备份，提问时由浏览器直连你填写的接口。',
    },
    showcase: {
      overline: '周易 · 现代心镜',
      titleLine1: '在不确定中，',
      titleLine2: '一面安静的镜子。',
      subtitle: '抛落三枚古铜钱，看清唯一在动的爻，待时间给出回响。',
      beginCast: '开始起卦',
      browseLibrary: '浏览六十四卦',
      beginNav: '进入',
      stageCaption: '49 革 · 审慎变革 · 九三动爻',
      strip: [
        { key: '01 · 起卦', val: '三枚方孔古铜钱' },
        { key: '02 · 照见', val: '六十四卦 · 双语对照' },
        { key: '03 · 回响', val: '七日或三十日复盘' },
      ],
    },
    legal: {
      updatedLabel: '最近更新 · 2026 年 12 月',
      privacyLabel: '隐私政策',
      privacyTitle: '你的镜子默认只留在本地',
      privacySections: [
        {
          heading: '1. 默认本地存储',
          body: '在默认情况下，你的所有起卦记录、手记、Echo 回访、偏好设置与可选的出生历法数据均仅保存在你当前设备的浏览器本地存储（localStorage）中。无需注册账号，你可随时在「设置」中导出 JSON 备份或一键重置全部本地数据。',
        },
        {
          heading: '2. 启用 AI 追问时的数据说明',
          body: '当你通过托管代理或自行填入 API Key 启用在线 AI 追问与解卦时，你输入的问题文本及当前卦象上下文会发送至所配置的第三方模型服务商（默认为 DeepSeek），用于流式生成回复。用户自行填写的 API Key 仅存储在当前浏览器 localStorage 中，不写入 JSON 备份，由浏览器直连你所配置的服务商接口。在本地 Mock 或离线模式下，不会有任何数据离开你的设备。',
        },
        {
          heading: '3. 无 Cookie 匿名统计',
          body: '若部署环境启用了访问统计，Yarrow 采用不使用 Cookie 的匿名统计服务（Plausible），仅统计页面与核心流程的聚合计数，不写入跟踪 Cookie，不识别个人身份。',
        },
      ],
      termsLabel: '使用条款',
      termsTitle: '温和自省 · 使用约定',
      termsSections: [
        {
          heading: '1. 仅作自我反思工具',
          body: 'Yarrow 结合《周易》公有领域文献与传统干支历法，旨在陪伴使用者梳理思绪与节奏。本应用任何内容均不构成医疗、法律、财务或心理专业建议。',
        },
        {
          heading: '2. 本地数据自行备份',
          body: '由于数据默认仅保存在本地设备，清理浏览器缓存或卸载应用可能导致未导出的手记丢失。重要记录请定期使用「设置 → 导出数据（JSON）」保存备份。',
        },
        {
          heading: '3. 合理使用',
          body: '为保障所有使用者的访问体验，针对在线 AI 追问代理接口的高频自动化请求或滥用行为可能会触发速率限制。',
        },
      ],
    },
  },
};
