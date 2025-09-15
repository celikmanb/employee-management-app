import { LitElement, html, css } from 'lit';
import { getCurrentLanguage, setLanguage } from '../utils/localization.js';

export class LanguageToggleComponent extends LitElement {
  static get properties() {
    return {
      currentLang: { type: String }
    };
  }

  constructor() {
    super();
    this.currentLang = getCurrentLanguage();
  }

  toggleLanguage() {
    const newLang = this.currentLang === 'en' ? 'tr' : 'en';
    setLanguage(newLang);
    this.currentLang = newLang;
    this.dispatchEvent(new CustomEvent('language-changed', {
      detail: { language: newLang },
      bubbles: true,
      composed: true
    }));
  }

  static get styles() {
    return css`
      .language-toggle {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 6px;
        padding: 0.5rem;
        cursor: pointer;
        transition: all 0.2s;
        color: white;
      }

      .language-toggle:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      .flag {
        width: 20px;
        height: 15px;
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: bold;
      }

      .flag.en {
        background: #1e3a8a;
        color: white;
      }

      .flag.tr {
        background: #dc2626;
        color: white;
      }
    `;
  }

  render() {
    return html`
      <div class="language-toggle" @click="${this.toggleLanguage}">
        <div class="flag ${this.currentLang}">
          ${this.currentLang === 'en' ? 'EN' : 'TR'}
        </div>
        <span>${this.currentLang === 'en' ? 'English' : 'Türkçe'}</span>
      </div>
    `;
  }
}

customElements.define('language-toggle', LanguageToggleComponent);
