import {
  DatetimeAdapter,
  MTX_DATETIME_FORMATS
} from "./chunk-DRR2TARQ.js";
import {
  DateFnsAdapter,
  DateFnsModule
} from "./chunk-U553O2SW.js";
import {
  addHours,
  addMinutes,
  addMonths,
  getHours,
  getMinutes,
  isValid,
  startOfMonth
} from "./chunk-TLC4V53K.js";
import "./chunk-4EF3ITPG.js";
import {
  DateAdapter,
  MAT_DATE_LOCALE
} from "./chunk-XIS45CBL.js";
import "./chunk-2B65QXGH.js";
import "./chunk-IZ4INNZP.js";
import "./chunk-XPWUPIGT.js";
import "./chunk-64TOX2KQ.js";
import "./chunk-RL6WURSM.js";
import "./chunk-HUPORIXJ.js";
import {
  Injectable,
  NgModule,
  inject,
  setClassMetadata,
  ɵɵdefineInjectable,
  ɵɵdefineInjector,
  ɵɵdefineNgModule
} from "./chunk-CF4K7RWI.js";
import "./chunk-6V5G26DK.js";
import "./chunk-FX2F2OLO.js";
import "./chunk-24RI65YR.js";
import "./chunk-MNWOX26N.js";
import "./chunk-PIW2SP2J.js";

// node_modules/@ng-matero/extensions-date-fns-adapter/fesm2022/extensions-date-fns-adapter.mjs
function range(length, valueFunction) {
  const valuesArray = Array(length);
  for (let i = 0; i < length; i++) {
    valuesArray[i] = valueFunction(i);
  }
  return valuesArray;
}
var DateFnsDateTimeAdapter = class _DateFnsDateTimeAdapter extends DatetimeAdapter {
  constructor() {
    super();
    const matDateLocale = inject(MAT_DATE_LOCALE, {
      optional: true
    });
    this.setLocale(matDateLocale);
  }
  setLocale(locale) {
    super.setLocale(locale);
  }
  getHour(date) {
    return getHours(date);
  }
  getMinute(date) {
    return getMinutes(date);
  }
  isInNextMonth(startDate, endDate) {
    const nextMonth = this.getDateInNextMonth(startDate);
    return super.sameMonthAndYear(nextMonth, endDate);
  }
  createDatetime(year, month, day, hour, minute) {
    if (month < 0 || month > 11) {
      throw Error(`Invalid month index "${month}". Month index has to be between 0 and 11.`);
    }
    if (day < 1) {
      throw Error(`Invalid date "${day}". Date has to be greater than 0.`);
    }
    if (hour < 0 || hour > 23) {
      throw Error(`Invalid hour "${hour}". Hour has to be between 0 and 23.`);
    }
    if (minute < 0 || minute > 59) {
      throw Error(`Invalid minute "${minute}". Minute has to be between 0 and 59.`);
    }
    const result = new Date(year, month, day, hour, minute);
    if (!isValid(result)) {
      throw Error(`Invalid date "${day}" for month with index "${month}".`);
    }
    return result;
  }
  getFirstDateOfMonth(date) {
    return startOfMonth(date);
  }
  getHourNames() {
    return range(24, (i) => i.toLocaleString(this.locale));
  }
  getMinuteNames() {
    return range(60, (i) => i.toLocaleString(this.locale));
  }
  addCalendarHours(date, hours) {
    return addHours(date, hours);
  }
  addCalendarMinutes(date, minutes) {
    return addMinutes(date, minutes);
  }
  deserialize(value) {
    return this._delegate.deserialize(value);
  }
  getDateInNextMonth(date) {
    return addMonths(date, 1);
  }
  static {
    this.ɵfac = function DateFnsDateTimeAdapter_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _DateFnsDateTimeAdapter)();
    };
  }
  static {
    this.ɵprov = ɵɵdefineInjectable({
      token: _DateFnsDateTimeAdapter,
      factory: _DateFnsDateTimeAdapter.ɵfac
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateFnsDateTimeAdapter, [{
    type: Injectable
  }], () => [], null);
})();
var MTX_DATE_FNS_FORMATS = {
  parse: {
    dateInput: "P",
    monthInput: "LLLL",
    yearInput: "yyyy",
    datetimeInput: "P p",
    timeInput: "p"
  },
  display: {
    dateInput: "P",
    monthInput: "LLLL",
    yearInput: "yyyy",
    datetimeInput: "P p",
    timeInput: "p",
    monthYearLabel: "yyyy",
    dateA11yLabel: "LLLL dd, yyyy",
    monthYearA11yLabel: "MMMM yyyy",
    popupHeaderDateLabel: "ccc, dd LLL"
  }
};
var DateFnsDatetimeModule = class _DateFnsDatetimeModule {
  static {
    this.ɵfac = function DateFnsDatetimeModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _DateFnsDatetimeModule)();
    };
  }
  static {
    this.ɵmod = ɵɵdefineNgModule({
      type: _DateFnsDatetimeModule,
      imports: [DateFnsModule]
    });
  }
  static {
    this.ɵinj = ɵɵdefineInjector({
      providers: [{
        provide: DatetimeAdapter,
        useClass: DateFnsDateTimeAdapter
      }],
      imports: [DateFnsModule]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(DateFnsDatetimeModule, [{
    type: NgModule,
    args: [{
      imports: [DateFnsModule],
      providers: [{
        provide: DatetimeAdapter,
        useClass: DateFnsDateTimeAdapter
      }]
    }]
  }], null, null);
})();
function provideDateFnsDatetimeAdapter(formats = MTX_DATE_FNS_FORMATS) {
  return [{
    provide: DateAdapter,
    useClass: DateFnsAdapter,
    deps: [MAT_DATE_LOCALE]
  }, {
    provide: DatetimeAdapter,
    useClass: DateFnsDateTimeAdapter
  }, {
    provide: MTX_DATETIME_FORMATS,
    useValue: formats
  }];
}
var MtxDateFnsDatetimeModule = class _MtxDateFnsDatetimeModule {
  static {
    this.ɵfac = function MtxDateFnsDatetimeModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _MtxDateFnsDatetimeModule)();
    };
  }
  static {
    this.ɵmod = ɵɵdefineNgModule({
      type: _MtxDateFnsDatetimeModule
    });
  }
  static {
    this.ɵinj = ɵɵdefineInjector({
      providers: [provideDateFnsDatetimeAdapter()]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MtxDateFnsDatetimeModule, [{
    type: NgModule,
    args: [{
      providers: [provideDateFnsDatetimeAdapter()]
    }]
  }], null, null);
})();
var MatDateFnsDatetimeModule = MtxDateFnsDatetimeModule;
export {
  DateFnsDateTimeAdapter,
  DateFnsDatetimeModule,
  MTX_DATE_FNS_FORMATS,
  MatDateFnsDatetimeModule,
  MtxDateFnsDatetimeModule,
  provideDateFnsDatetimeAdapter
};
//# sourceMappingURL=@ng-matero_extensions-date-fns-adapter.js.map
