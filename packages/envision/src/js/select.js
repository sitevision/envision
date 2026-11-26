/**
 * --------------------------------------------------------------------------
 * Licensed under MIT https://github.com/sitevision/envision/blob/master/LICENSE
 * --------------------------------------------------------------------------
 */

import Util from './util/util';
import { getNodes } from './util/nodes';

const NAME = 'envSelect';
const XML_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';

const lang = {
   sv: {
      add: 'Lägg till',
      remove_button: 'Ta bort val',
      clear_button: 'Rensa',
      no_results: 'Inga alternativ matchar',
   },
   en: {
      add: 'Add',
      remove_button: 'Remove',
      clear_button: 'Clear',
      no_results: 'No results found',
   },
   no: {
      add: 'Legg til',
      remove_button: 'Fjern',
      clear_button: 'Tøm',
      no_results: 'Ingen resultater funnet',
   },
};

const defaults = {
   staticConfig: {
      wrapperClass: 'env-select',
      inputClass: 'env-select__input',
      dropdownClass: 'env-select__dropdown',
      dropdownContentClass: 'env-select__dropdown__content',
      // Tom Select uses .item to find a tag's index during removal.
      itemClass: 'env-select__item item',
      optionClass: 'env-select__dropdown__option',
      plugins: {
         caret_position: {},
         input_autogrow: {},
         remove_button: {
            title: `${lang.sv.remove_button}`,
            className: 'env-select__item__remove',
         },
         clear_button: {
            title: `${lang.sv.clear_button}`,
            html: function (data) {
               return `<button type="button" class="env-select__input__clear">${data.title}</button>`;
            },
         },
      },
   },
   userConfig: {
      allowEmptyOption: false,
      valueField: 'value',
      labelField: 'text',
      searchField: ['text'],
      dropdownParent: null,
      maxItems: null,
      options: null,
      maxOptions: null,
      items: null,
      create: false,
      clearButton: true,
      placeholder: null,
      clearAfterSelect: true,
      sortField: undefined,
      createFilter: function (input) {
         input = input.toLowerCase();
         return !(input in this.options);
      },
      preload: false,
      render: {
         option: function (data, escape) {
            return '<div>' + escape(data[this.settings.labelField]) + '</div>';
         },
         item: function (data, escape) {
            return '<div>' + escape(data[this.settings.labelField]) + '</div>';
         },
         option_create: function (data, escape) {
            return `<div class="create">${
               this.settings.i18n.add
            } <strong>${escape(data.input)}</strong>&hellip;</div>`;
         },
         no_results: function () {
            return `<div class="no-results">${this.settings.i18n.no_results}</div>`;
         },
         loading: function () {
            return (
               '<div class="env-select__spinner env-spinner-bounce">' +
               '<div class="env-bounce1"></div><div class="env-bounce2"></div>' +
               '<div class="env-bounce3"></div></div>'
            );
         },
      },
      load: null, // function(query, callback) { ... }
      onInitialize: null, // function() { ... }
      onChange: null, // function(value) { ... }
      onItemAdd: null, // function(value, item) { ... }
      onItemRemove: null, // function(value, item) { ... }
      onClear: null, // function() { ... }
      onOptionAdd: null, // function(value, data) { ... }
      onOptionRemove: null, // function(value) { ... }
      onOptionClear: null, // function() { ... }
      onDropdownOpen: null, // function(dropdown) { ... }
      onDropdownClose: null, // function(dropdown) { ... }
      onType: null, // function(str) { ... }
      onFocus: null, // function() { ... }
      onBlur: null, // function() { ... },
      onLoad: null, // function(options, optgroup) { ... },
      i18n: 'sv',
   },
};

const SelectPlugin = function (el, settings, TomSelect) {
   this.el = el;
   this.settings = settings;
   const inputId = el.id;
   const labels = Array.from(el.labels ?? []).filter(
      (label) => inputId && label.htmlFor === inputId
   );
   const inputClasses = [
      'env-form-input',
      'env-assistive-text',
      'env-select--locked',
   ].map((name) => [name, el.classList.contains(name)]);
   const inputAttributes = ['multiple', 'tabindex', 'disabled', 'readonly'].map(
      (name) => [name, el.getAttribute(name)]
   );

   // Initialize
   this.el.classList.remove('env-form-input');
   let select = new TomSelect(this.el, this.settings);

   select.control.classList.add('env-select__input');
   select.input.classList.add('env-assistive-text');

   if (this.settings.maxItems === 1) {
      // Add arrow down icon for single select.
      const svgEl = document.createElementNS(XML_NS, 'svg');
      const useEl = document.createElementNS(XML_NS, 'use');
      useEl.setAttributeNS(
         XLINK_NS,
         'href',
         '/sitevision/envision-icons.svg#icon-angle-down'
      );
      svgEl.appendChild(useEl);
      svgEl.classList.add('env-icon');
      select.wrapper.appendChild(svgEl);
   }

   // API
   this.addOptions = select.addOption.bind(select);
   this.load = select.load.bind(select);
   this.getOption = select.getOption.bind(select);
   this.updateOption = select.updateOption.bind(select);
   this.removeOption = select.removeOption.bind(select);
   this.getItem = select.getItem.bind(select);
   this.addItem = select.addItem.bind(select);
   this.refreshOptions = select.refreshOptions.bind(select);
   this.getValue = select.getValue.bind(select);
   this.setValue = select.setValue.bind(select);
   this.open = select.open.bind(select);
   this.close = select.close.bind(select);
   this.clear = select.clear.bind(select);
   this.clearOptions = select.clearOptions.bind(select);
   this.clearFilter = select.clearFilter.bind(select);
   this.lock = function () {
      select.lock();
      if (select.input.tagName === 'SELECT') {
         select.input.disabled = true;
      }
      select.input.readOnly = true;
      select.control_input.readOnly = true;
   };
   this.unlock = function () {
      select.unlock();
      if (select.input.tagName === 'SELECT') {
         select.input.disabled = false;
      }
      select.input.readOnly = false;
      select.control_input.readOnly = false;
   };
   this.focus = select.focus.bind(select);
   this.blur = select.blur.bind(select);
   this.disable = select.disable.bind(select);
   this.enable = select.enable.bind(select);
   this.destroy = function () {
      const focusId = select.focus_node.id;
      select.destroy();
      labels.forEach((label) => {
         if (label.htmlFor === focusId) {
            label.htmlFor = inputId;
         }
      });
      inputClasses.forEach(([name, present]) => {
         el.classList.toggle(name, present);
      });
      inputAttributes.forEach(([name, value]) => {
         if (value === null) {
            el.removeAttribute(name);
         } else {
            el.setAttribute(name, value);
         }
      });
      if (el[NAME] === this) {
         delete el[NAME];
      }
      for (let key in this) {
         if (Object.prototype.hasOwnProperty.call(this, key)) {
            delete this[key];
         }
      }
      select = null;
   };
   // Locked is similar to readonly
   if (
      this.el.classList.contains('env-select--locked') ||
      this.el.getAttribute('readonly') !== null
   ) {
      select.control_input.classList.remove('env-select--locked');
      select.input.classList.remove('env-select--locked');
      this.lock();
   }
   return this;
};

const getSettings = (options, node) => {
   // Remove unwanted settings
   options = Util.normalizeOptions(options, defaults.userConfig);

   // Merge user settings with envision and user defaults
   let settings = Util.extend(
      true,
      {},
      defaults.staticConfig,
      defaults.userConfig,
      options
   );

   if (settings.sortField === undefined) {
      const { labelField } = settings;
      settings.sortField = function (a, b) {
         const aLabel = String(this.items[a.id]?.[labelField] ?? '');
         const bLabel = String(this.items[b.id]?.[labelField] ?? '');
         return aLabel && bLabel ? aLabel.localeCompare(bLabel) : 0;
      };
   }

   if (settings.maxItems === 1) {
      // Settings not allowed in Single select
      delete settings.plugins.clear_button;
      delete settings.plugins.input_autogrow;
      delete settings.plugins.caret_position;
      delete settings.plugins.remove_button;
   } else {
      // Setting only allowed for Single select
      delete settings.allowEmptyOption;
   }

   if (!settings.clearButton) {
      // Custom option clearButton will activate
      // clear_button plugin. If set to false, remove
      // plugin from settings
      delete settings.plugins.clear_button;
   }

   // Must remove from settings to use HTML markup
   ['items', 'placeholder', 'options'].forEach((prop) => {
      if (!settings[prop]) {
         delete settings[prop];
      }
   });

   settings.onDropdownOpen = function (dropDnEl) {
      // Always make dropdown visible on page
      dropDnEl.scrollIntoView({
         behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth',
         block: 'nearest',
      });

      // Possible user added callback
      if (typeof options.onDropdownOpen === 'function') {
         options.onDropdownOpen.call(this, dropDnEl);
      }
   };

   settings.onBlur = function () {
      const input = this.control_input;

      // Placeholder is not automatically restored on blur
      if (input?.tagName === 'INPUT' && this.settings?.placeholder) {
         input.setAttribute('placeholder', this.settings.placeholder);
      }

      // Possible user added callback
      if (typeof options.onBlur === 'function') {
         options.onBlur.call(this);
      }
   };

   // Handle language option
   // May be set to string 'sv', 'en' - use lang variable
   // or set to object with custom text.
   settings.i18n = Util.getLanguageOptions(settings?.i18n, lang, node);

   // Translate plugin texts
   for (let name in settings.plugins) {
      if (settings.plugins[name].title && settings.i18n[name]) {
         settings.plugins[name].title = settings.i18n[name];
      }
   }

   return settings;
};

// Plugin / extension for envision library
export default async (elements, options) => {
   const nodes = getNodes(elements);
   if (nodes.length > 0) {
      const { default: TomSelect } = await import(
         /* webpackChunkName: "tom-select" */ 'tom-select'
      );
      return nodes.map((node) => {
         if (!node[NAME]) {
            node[NAME] = new SelectPlugin(
               node,
               getSettings(options, node),
               TomSelect
            );
         }
         return node[NAME];
      });
   }
};
