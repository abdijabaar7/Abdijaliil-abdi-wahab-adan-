export type SpecialtyKey = "ortho" | "trauma" | "fracture" | "msk";

export type AnatomyRegionKey =
  | "Spine"
  | "Shoulder"
  | "Elbow"
  | "Wrist"
  | "Hip"
  | "Knee"
  | "Ankle"
  | "Foot";

export interface Dictionary {
  meta: {
    siteName: string;
    doctorName: string;
    doctorShort: string;
    specialtySubtitle: string;
    locationShort: string;
    defaultTitle: string;
    defaultDescription: string;
  };
  nav: {
    home: string;
    about: string;
    expertise: string;
    anatomy: string;
    treatments: string;
    testimonials: string;
    contact: string;
    bookAppointment: string;
    adminPortal: string;
    openMenu: string;
    closeMenu: string;
    toggleTheme: string;
    languageSwitcher: string;
  };
  common: {
    editablePlaceholder: string;
    samplePlaceholderBadge: string;
    medicalDisclaimer: string;
    learnMore: string;
    viewAllSpecialties: string;
    backHome: string;
    whatsapp: string;
    loading: string;
    verifiedClaimsNote: string;
  };
  hero: {
    locationBadge: string;
    tagline: string;
    doctorTitleLine: string;
    intro: string;
    ctaBook: string;
    ctaAnatomy: string;
    portraitCaption: string;
    portraitSubcaption: string;
    portraitBadge: string;
    floatingPatientsValue: string;
    floatingPatientsLabel: string;
    floatingRatingLabel: string;
  };
  stats: {
    patientsValue: string;
    patientsLabel: string;
    patientsDesc: string;
    experienceValue: string;
    experienceLabel: string;
    experienceDesc: string;
    ratingValue: string;
    ratingLabel: string;
    ratingDesc: string;
  };
  homeAbout: {
    eyebrow: string;
    title: string;
    copy: string;
    educationLabel: string;
    educationValue: string;
    affiliationLabel: string;
    affiliationValue: string;
    languagesLabel: string;
    languagesValue: string;
    readFullBio: string;
    imageAlt: string;
  };
  homeExpertise: {
    eyebrow: string;
    title: string;
    activePathwayLabel: string;
    items: Record<
      SpecialtyKey,
      {
        number: string;
        shortTitle: string;
        shortDesc: string;
        fullTitle: string;
        fullDesc: string;
      }
    >;
  };
  homeCta: {
    title: string;
    subtitle: string;
    bookBtn: string;
    phoneBtn: string;
  };
  footer: {
    subtitle: string;
    emailNotice: string;
    disclaimer: string;
    placeholdersNote: string;
  };
  aboutPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    bio: string;
    portraitCaption: string;
    journeyTitle: string;
    credentials: Array<{
      category: string;
      title: string;
      detail: string;
    }>;
    valuesTitle: string;
    valuesSubtitle: string;
    valuesDesc: string;
    valuesPoints: string[];
    clinicImageAlt: string;
    workshopTitle: string;
    workshopDescription: string;
    workshopAltPrefix: string;
  };
  expertisePage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    imageAlt: string;
    cards: Array<{
      id: string;
      icon: string;
      title: string;
      description: string;
      regionFocus: AnatomyRegionKey;
    }>;
  };
  anatomy: {
    eyebrow: string;
    title: string;
    previewTitle: string;
    subtitle: string;
    anteriorBtn: string;
    posteriorBtn: string;
    resetBtn: string;
    zoomLabel: string;
    orbitLabel: string;
    selectedFocusEyebrow: string;
    relatedConditionsLabel: string;
    treatmentPathwayLabel: string;
    bookEvaluationBtn: string;
    openFullTreatments: string;
    clickHint: string;
    fallbackBadge: string;
    fallbackNotice: string;
    webglUnavailableNotice: string;
    modelPendingNotice: string;
    liveGlbBadge: string;
    keyboardSelectLabel: string;
    regions: Record<
      AnatomyRegionKey,
      {
        shortLabel: string;
        title: string;
        description: string;
        conditions: string;
        pathway: string;
        referenceMesh: string;
        cameraTargetLabel: string;
      }
    >;
    educationCards: Array<{
      title: string;
      description: string;
    }>;
  };
  testimonialsPage: {
    eyebrow: string;
    title: string;
    badge: string;
    overallRatingLabel: string;
    overallRatingSub: string;
    consentNote: string;
    homePreviewQuotes: Array<{
      quote: string;
      author: string;
    }>;
    cards: Array<{
      badge: string;
      quote: string;
      author: string;
    }>;
  };
  bookingPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backLabel: string;
    stepLabel: string;
    consultationTypeLabel: string;
    inPersonBtn: string;
    onlineBtn: string;
    onlineMethodLabel: string;
    onlineMethods: {
      video: string;
      voice: string;
      whatsapp: string;
    };
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    serviceLabel: string;
    durationLabel: string;
    duration30: string;
    duration45: string;
    dateLabel: string;
    slotsLabel: string;
    noSlotsMessage: string;
    slotTakenBadge: string;
    notesLabel: string;
    notesPlaceholder: string;
    consentLabel: string;
    submitBtn: string;
    submittingBtn: string;
    summaryTitle: string;
    initialStatusLabel: string;
    statusPending: string;
    statusConfirmed: string;
    statusCancelled: string;
    summaryFields: {
      type: string;
      method: string;
      service: string;
      duration: string;
      date: string;
      time: string;
      reference: string;
    };
    confirmationTitle: string;
    confirmationBody: string;
    bookAnotherBtn: string;
    validation: {
      nameRequired: string;
      phoneRequired: string;
      phoneInvalid: string;
      emailInvalid: string;
      dateRequired: string;
      slotRequired: string;
      consentRequired: string;
      conflictError: string;
      genericError: string;
    };
    services: Array<{
      id: string;
      name: string;
    }>;
  };
  contactPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    phoneLabel: string;
    phoneValue: string;
    whatsappLabel: string;
    whatsappValue: string;
    addressLabel: string;
    addressValue: string;
    hoursLabel: string;
    hoursValue: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactInfoLabel: string;
    contactInfoPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendBtn: string;
    sendingBtn: string;
    successMessage: string;
    errorMessage: string;
    mapTitle: string;
    mapDescription: string;
  };
  admin: {
    portalSubtitle: string;
    publicWebsite: string;
    signOut: string;
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    signInBtn: string;
    signingInBtn: string;
    demoBypassHint: string;
    demoSignInBtn: string;
    invalidCredentials: string;
    nav: {
      overview: string;
      appointments: string;
      patients: string;
      schedule: string;
      services: string;
      testimonials: string;
      gallery: string;
      messages: string;
      settings: string;
    };
    kpi: {
      patientsAssisted: string;
      pendingRequests: string;
      patientRating: string;
      activeSpecialties: string;
    };
    appointmentsTable: {
      title: string;
      searchPlaceholder: string;
      allStatuses: string;
      pending: string;
      confirmed: string;
      cancelled: string;
      completed: string;
      idCol: string;
      patientCol: string;
      serviceCol: string;
      typeCol: string;
      dateCol: string;
      statusCol: string;
      actionsCol: string;
      confirmAction: string;
      cancelAction: string;
      completeAction: string;
      emptyState: string;
    };
    sections: {
      patientsTitle: string;
      patientsSubtitle: string;
      servicesTitle: string;
      servicesSubtitle: string;
      testimonialsTitle: string;
      testimonialsSubtitle: string;
      galleryTitle: string;
      gallerySubtitle: string;
      messagesTitle: string;
      messagesSubtitle: string;
      settingsTitle: string;
      settingsSubtitle: string;
      auditTitle: string;
      saveBtn: string;
      savedNotice: string;
      approveAction: string;
      hideAction: string;
      markReadAction: string;
    };
  };
}
