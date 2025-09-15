export const translations = {
  en: {
    employees: 'Employees',
    addNew: 'Add New',

    employeeList: 'Employee List',
    firstName: 'First Name',
    lastName: 'Last Name',
    dateOfEmployment: 'Date of Employment',
    dateOfBirth: 'Date of Birth',
    phone: 'Phone',
    email: 'Email',
    department: 'Department',
    position: 'Position',
    actions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',

    addEmployee: 'Add Employee',
    save: 'Save',
    cancel: 'Cancel',

    editEmployee: 'Edit Employee',
    editingEmployee: 'You are editing {name}',

    areYouSure: 'Are you sure?',
    deleteConfirmation: 'Selected Employee record of {name} will be deleted',
    proceed: 'Proceed',

    pleaseSelect: 'Please Select',

    search: 'Search',

    page: 'Page',
    of: 'of',

    required: 'This field is required',
    invalidEmail: 'Please enter a valid email address',
    invalidPhone: 'Please enter a valid phone number',
    invalidDate: 'Please enter a valid date',

    employeeAdded: 'Employee added successfully',
    employeeUpdated: 'Employee updated successfully',
    employeeDeleted: 'Employee deleted successfully',

    errorOccurred: 'An error occurred',
    employeeNotFound: 'Employee not found'
  },

  tr: {

    employees: 'Çalışanlar',
    addNew: 'Yeni Ekle',


    employeeList: 'Çalışan Listesi',
    firstName: 'Ad',
    lastName: 'Soyad',
    dateOfEmployment: 'İşe Giriş Tarihi',
    dateOfBirth: 'Doğum Tarihi',
    phone: 'Telefon',
    email: 'E-posta',
    department: 'Departman',
    position: 'Pozisyon',
    actions: 'İşlemler',
    edit: 'Düzenle',
    delete: 'Sil',


    addEmployee: 'Çalışan Ekle',
    save: 'Kaydet',
    cancel: 'İptal',


    editEmployee: 'Çalışan Düzenle',
    editingEmployee: '{name} adlı çalışanı düzenliyorsunuz',


    areYouSure: 'Emin misiniz?',
    deleteConfirmation: '{name} adlı çalışan kaydı silinecek',
    proceed: 'Devam Et',


    pleaseSelect: 'Lütfen Seçiniz',


    search: 'Ara',


    page: 'Sayfa',
    of: '/',


    required: 'Bu alan zorunludur',
    invalidEmail: 'Lütfen geçerli bir e-posta adresi girin',
    invalidPhone: 'Lütfen geçerli bir telefon numarası girin',
    invalidDate: 'Lütfen geçerli bir tarih girin',


    employeeAdded: 'Çalışan başarıyla eklendi',
    employeeUpdated: 'Çalışan başarıyla güncellendi',
    employeeDeleted: 'Çalışan başarıyla silindi',


    errorOccurred: 'Bir hata oluştu',
    employeeNotFound: 'Çalışan bulunamadı'
  }
};

let currentLang = 'en';
let languageChangeListeners = [];

export function getCurrentLanguage() {
  const htmlLang = document.documentElement.lang;
  const lang = htmlLang && htmlLang.startsWith('tr') ? 'tr' : 'en';
  currentLang = lang;
  return lang;
}

export function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  languageChangeListeners.forEach(listener => {
    listener(lang);
  });
}

export function addLanguageChangeListener(listener) {
  languageChangeListeners.push(listener);

  return () => {
    const index = languageChangeListeners.indexOf(listener);
    if (index > -1) {
      languageChangeListeners.splice(index, 1);
    }
  };
}

export function t(key, params = {}) {
  const lang = getCurrentLanguage();
  let translation = translations[lang][key] || translations.en[key] || key;

  Object.keys(params).forEach(param => {
    translation = translation.replace(`{${param}}`, params[param]);
  });

  return translation;
}

export function formatDate(dateString, locale = null) {
  if (!dateString) return '';

  const date = new Date(dateString);
  const lang = locale || getCurrentLanguage();

  return date.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}
