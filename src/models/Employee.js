export class Employee {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.firstName = data.firstName || '';
    this.lastName = data.lastName || '';
    this.dateOfEmployment = data.dateOfEmployment || '';
    this.dateOfBirth = data.dateOfBirth || '';
    this.phone = data.phone || '';
    this.email = data.email || '';
    this.department = data.department || '';
    this.position = data.position || '';
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  get fullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  validate() {
    const errors = [];
    
    if (!this.firstName.trim()) {
      errors.push('firstName');
    }
    
    if (!this.lastName.trim()) {
      errors.push('lastName');
    }
    
    if (!this.dateOfEmployment) {
      errors.push('dateOfEmployment');
    } else if (!this.isValidDate(this.dateOfEmployment)) {
      errors.push('dateOfEmployment');
    }
    
    if (!this.dateOfBirth) {
      errors.push('dateOfBirth');
    } else if (!this.isValidDate(this.dateOfBirth)) {
      errors.push('dateOfBirth');
    }
    
    if (!this.phone.trim()) {
      errors.push('phone');
    } else if (!this.isValidPhone(this.phone)) {
      errors.push('phone');
    }
    
    if (!this.email.trim()) {
      errors.push('email');
    } else if (!this.isValidEmail(this.email)) {
      errors.push('email');
    }
    
    if (!this.department) {
      errors.push('department');
    }
    
    if (!this.position) {
      errors.push('position');
    }
    
    return errors;
  }

  isValidDate(dateString) {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  }

  isValidPhone(phone) {
    const phoneRegex = /^[+]?[0-9\s\-()]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  toJSON() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      dateOfEmployment: this.dateOfEmployment,
      dateOfBirth: this.dateOfBirth,
      phone: this.phone,
      email: this.email,
      department: this.department,
      position: this.position
    };
  }

  static fromJSON(data) {
    return new Employee(data);
  }
}

export const DEPARTMENTS = ['Analytics', 'Tech'];
export const POSITIONS = ['Junior', 'Medior', 'Senior'];
