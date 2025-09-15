import { LitElement, html, css } from 'lit';
import { Router } from '@vaadin/router';
import { store } from '../store/employeeStore.js';
import { loadEmployees } from '../store/employeeStore.js';
import { t, addLanguageChangeListener } from '../utils/localization.js';
import '../components/EmployeeList.js';
import '../components/AddEmployee.js';
import '../components/EditEmployee.js';
import '../components/LanguageToggle.js';
import { log } from '@vaadin/router/dist/resolver/utils.js';

export class AppComponent extends LitElement {
  static get properties() {
    return {
      currentRoute: { type: String },
      currentLang: { type: String }
    };
  }

  constructor() {
    super();
    this.currentRoute = '/';
    this.currentLang = document.documentElement.lang || 'en';
    this.unsubscribeLanguage = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribeLanguage = addLanguageChangeListener(() => {
      this.currentLang = document.documentElement.lang || 'en';
      this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.unsubscribeLanguage) {
      this.unsubscribeLanguage();
    }
    document.removeEventListener('navigate', this.handleNavigation);
  }

  firstUpdated() {
    this.setupRouter();
    store.dispatch(loadEmployees());
    document.addEventListener('navigate', this.handleNavigation);
  }

  handleNavigation = (event) => {
    event.preventDefault();
    this.router.url = event.detail.path;
  }

  setupRouter() {
    this.router = new Router(this.shadowRoot.querySelector('#outlet'));
    this.router.setRoutes([
      {
        path: '/',
        component: 'employee-list',
        name: 'employee-list'
      },
      {
        path: '/add',
        component: 'add-employee',
        name: 'add-employee'
      },
      {
        path: '/edit/:id',
        component: 'edit-employee',
        name: 'edit-employee'
      },
      {
        path: '(.*)',
        component: 'employee-list'
      }
    ]);
  }

  static get styles() {
    return css`
      :host {
        display: block;
        min-height: 100vh;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        background-color: #f5f5f5;
      }

      .app-container {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .header {
        background: linear-gradient(135deg, #ff6600 0%, #ff8533 100%);
        color: white;
        padding: 1rem 2rem;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      }

      .header-content {
        display: flex;
        justify-content: end;
        align-items: center;
        margin: 0 auto;
      }

      .logo-section {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .app-title {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0;
      }

      .nav-section {
        display: flex;
        align-items: center;
        gap: 1.5rem;
      }

      .nav-link {
        color: white;
        text-decoration: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        transition: background-color 0.2s;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .nav-link:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }

      .add-button {
        background-color: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
      }

      .add-button:hover {
        background-color: rgba(255, 255, 255, 0.3);
        transform: translateY(-1px);
      }

      .main-content {
        flex: 1;
        padding: 0;
        width: 100%;
        box-sizing: border-box;
      }

      #outlet {
        display: block;
      }

      @media (max-width: 768px) {
        .header {
          padding: 1rem;
        }

        .header-content {
          flex-direction: column;
          gap: 1rem;
          align-items: flex-start;
        }

        .nav-section {
          width: 100%;
          justify-content: space-between;
        }

        .main-content {
          padding: 1rem;
        }
      }
    `;
  }

  render() {
    return html`
      <div class="app-container">
        <header class="header">
          <div class="header-content">
            <nav class="nav-section">
              <a href="/" class="nav-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
                ${t('employees')}
              </a>
              <a href="/add" class="add-button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                </svg>
                ${t('addNew')}
              </a>
              <language-toggle></language-toggle>
            </nav>
          </div>
        </header>
        
        <main class="main-content">
          <div id="outlet"></div>
        </main>
      </div>
    `;
  }
}

customElements.define('app-component', AppComponent);
