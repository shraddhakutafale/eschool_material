import {
  MatIconButton
} from "./chunk-QNC4I3B4.js";
import "./chunk-XIS45CBL.js";
import "./chunk-2B65QXGH.js";
import "./chunk-IZ4INNZP.js";
import "./chunk-XPWUPIGT.js";
import "./chunk-64TOX2KQ.js";
import "./chunk-RL6WURSM.js";
import {
  CommonModule
} from "./chunk-HUPORIXJ.js";
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostBinding,
  Input,
  NgModule,
  Output,
  ViewEncapsulation,
  booleanAttribute,
  inject,
  setClassMetadata,
  ɵɵInputTransformsFeature,
  ɵɵadvance,
  ɵɵclassMap,
  ɵɵclassProp,
  ɵɵconditional,
  ɵɵdefineComponent,
  ɵɵdefineInjector,
  ɵɵdefineNgModule,
  ɵɵelement,
  ɵɵelementEnd,
  ɵɵelementStart,
  ɵɵgetCurrentView,
  ɵɵlistener,
  ɵɵnamespaceSVG,
  ɵɵnextContext,
  ɵɵprojection,
  ɵɵprojectionDef,
  ɵɵresetView,
  ɵɵrestoreView,
  ɵɵtemplate
} from "./chunk-CF4K7RWI.js";
import "./chunk-6V5G26DK.js";
import "./chunk-FX2F2OLO.js";
import "./chunk-24RI65YR.js";
import "./chunk-MNWOX26N.js";
import "./chunk-PIW2SP2J.js";

// node_modules/@ng-matero/extensions/fesm2022/mtxAlert.mjs
var _c0 = ["*"];
function MtxAlert_Conditional_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r1 = ɵɵgetCurrentView();
    ɵɵelementStart(0, "div", 0)(1, "button", 1);
    ɵɵlistener("click", function MtxAlert_Conditional_1_Template_button_click_1_listener() {
      ɵɵrestoreView(_r1);
      const ctx_r1 = ɵɵnextContext();
      return ɵɵresetView(ctx_r1._onClosed());
    });
    ɵɵnamespaceSVG();
    ɵɵelementStart(2, "svg", 2);
    ɵɵelement(3, "path", 3);
    ɵɵelementEnd()()();
  }
}
var MtxAlert = class _MtxAlert {
  constructor() {
    this._changeDetectorRef = inject(ChangeDetectorRef);
    this.type = "default";
    this.dismissible = false;
    this.elevation = 0;
    this.closed = new EventEmitter();
  }
  get _hostClassList() {
    return `mtx-alert-${this.type} mat-elevation-z${this.elevation}`;
  }
  _onClosed() {
    this._changeDetectorRef.markForCheck();
    this.closed.emit(this);
  }
  static {
    this.ɵfac = function MtxAlert_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _MtxAlert)();
    };
  }
  static {
    this.ɵcmp = ɵɵdefineComponent({
      type: _MtxAlert,
      selectors: [["mtx-alert"]],
      hostAttrs: ["role", "alert", 1, "mtx-alert"],
      hostVars: 4,
      hostBindings: function MtxAlert_HostBindings(rf, ctx) {
        if (rf & 2) {
          ɵɵclassMap(ctx._hostClassList);
          ɵɵclassProp("mtx-alert-dismissible", ctx.dismissible);
        }
      },
      inputs: {
        type: "type",
        dismissible: [2, "dismissible", "dismissible", booleanAttribute],
        elevation: "elevation"
      },
      outputs: {
        closed: "closed"
      },
      exportAs: ["mtxAlert"],
      features: [ɵɵInputTransformsFeature],
      ngContentSelectors: _c0,
      decls: 2,
      vars: 1,
      consts: [[1, "mtx-alert-close"], ["mat-icon-button", "", "type", "button", "aria-label", "Close", 3, "click"], ["viewBox", "0 0 24 24", "width", "24px", "height", "24px", "fill", "currentColor", "focusable", "false"], ["d", "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"]],
      template: function MtxAlert_Template(rf, ctx) {
        if (rf & 1) {
          ɵɵprojectionDef();
          ɵɵprojection(0);
          ɵɵtemplate(1, MtxAlert_Conditional_1_Template, 4, 0, "div", 0);
        }
        if (rf & 2) {
          ɵɵadvance();
          ɵɵconditional(ctx.dismissible ? 1 : -1);
        }
      },
      dependencies: [MatIconButton],
      styles: [".mtx-alert{position:relative;display:block;padding:.75rem 1rem;margin-bottom:1rem;line-height:1.5;border:1px solid var(--mtx-alert-outline-color, var(--mat-sys-outline-variant));border-radius:var(--mtx-alert-container-shape, var(--mat-sys-corner-small));background-color:var(--mtx-alert-background-color, var(--mat-sys-surface-container));color:var(--mtx-alert-text-color, var(--mat-sys-on-surface))}.mtx-alert.mtx-alert-info{border-color:var(--mtx-alert-info-outline-color, light-dark(#abc7ff, #005cbb));background-color:var(--mtx-alert-info-background-color, light-dark(#d7e3ff, #002f65));color:var(--mtx-alert-info-text-color, light-dark(#002f65, #d7e3ff))}.mtx-alert.mtx-alert-success{border-color:var(--mtx-alert-success-outline-color, light-dark(#02e600, #026e00));background-color:var(--mtx-alert-success-background-color, light-dark(#cbffb8, #013a00));color:var(--mtx-alert-success-text-color, light-dark(#013a00, #cbffb8))}.mtx-alert.mtx-alert-warning{border-color:var(--mtx-alert-warning-outline-color, light-dark(#cdcd00, #626200));background-color:var(--mtx-alert-warning-background-color, light-dark(#fffeac, #323200));color:var(--mtx-alert-warning-text-color, light-dark(#323200, #fffeac))}.mtx-alert.mtx-alert-danger{border-color:var(--mtx-alert-danger-outline-color, light-dark(#ffb4a8, #c00100));background-color:var(--mtx-alert-danger-background-color, light-dark(#ffdad4, #690100));color:var(--mtx-alert-danger-text-color, light-dark(#690100, #ffdad4))}.mtx-alert-close{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:3rem;height:3rem}[dir=rtl] .mtx-alert-close{right:auto;left:0}.mtx-alert-dismissible{padding-right:3rem}\n"],
      encapsulation: 2,
      changeDetection: 0
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MtxAlert, [{
    type: Component,
    args: [{
      selector: "mtx-alert",
      exportAs: "mtxAlert",
      host: {
        "class": "mtx-alert",
        "[class.mtx-alert-dismissible]": "dismissible",
        "role": "alert"
      },
      encapsulation: ViewEncapsulation.None,
      changeDetection: ChangeDetectionStrategy.OnPush,
      imports: [MatIconButton],
      template: '<ng-content></ng-content>\n@if (dismissible) {\n  <div class="mtx-alert-close">\n    <button mat-icon-button type="button" aria-label="Close" (click)="_onClosed()">\n      <svg viewBox="0 0 24 24" width="24px" height="24px" fill="currentColor" focusable="false">\n        <path\n          d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"\n        />\n      </svg>\n    </button>\n  </div>\n}\n',
      styles: [".mtx-alert{position:relative;display:block;padding:.75rem 1rem;margin-bottom:1rem;line-height:1.5;border:1px solid var(--mtx-alert-outline-color, var(--mat-sys-outline-variant));border-radius:var(--mtx-alert-container-shape, var(--mat-sys-corner-small));background-color:var(--mtx-alert-background-color, var(--mat-sys-surface-container));color:var(--mtx-alert-text-color, var(--mat-sys-on-surface))}.mtx-alert.mtx-alert-info{border-color:var(--mtx-alert-info-outline-color, light-dark(#abc7ff, #005cbb));background-color:var(--mtx-alert-info-background-color, light-dark(#d7e3ff, #002f65));color:var(--mtx-alert-info-text-color, light-dark(#002f65, #d7e3ff))}.mtx-alert.mtx-alert-success{border-color:var(--mtx-alert-success-outline-color, light-dark(#02e600, #026e00));background-color:var(--mtx-alert-success-background-color, light-dark(#cbffb8, #013a00));color:var(--mtx-alert-success-text-color, light-dark(#013a00, #cbffb8))}.mtx-alert.mtx-alert-warning{border-color:var(--mtx-alert-warning-outline-color, light-dark(#cdcd00, #626200));background-color:var(--mtx-alert-warning-background-color, light-dark(#fffeac, #323200));color:var(--mtx-alert-warning-text-color, light-dark(#323200, #fffeac))}.mtx-alert.mtx-alert-danger{border-color:var(--mtx-alert-danger-outline-color, light-dark(#ffb4a8, #c00100));background-color:var(--mtx-alert-danger-background-color, light-dark(#ffdad4, #690100));color:var(--mtx-alert-danger-text-color, light-dark(#690100, #ffdad4))}.mtx-alert-close{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:3rem;height:3rem}[dir=rtl] .mtx-alert-close{right:auto;left:0}.mtx-alert-dismissible{padding-right:3rem}\n"]
    }]
  }], null, {
    _hostClassList: [{
      type: HostBinding,
      args: ["class"]
    }],
    type: [{
      type: Input
    }],
    dismissible: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    elevation: [{
      type: Input
    }],
    closed: [{
      type: Output
    }]
  });
})();
var MtxAlertModule = class _MtxAlertModule {
  static {
    this.ɵfac = function MtxAlertModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _MtxAlertModule)();
    };
  }
  static {
    this.ɵmod = ɵɵdefineNgModule({
      type: _MtxAlertModule,
      imports: [CommonModule, MtxAlert],
      exports: [MtxAlert]
    });
  }
  static {
    this.ɵinj = ɵɵdefineInjector({
      imports: [CommonModule, MtxAlert]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MtxAlertModule, [{
    type: NgModule,
    args: [{
      imports: [CommonModule, MtxAlert],
      exports: [MtxAlert]
    }]
  }], null, null);
})();
export {
  MtxAlert,
  MtxAlertModule
};
//# sourceMappingURL=@ng-matero_extensions_alert.js.map
