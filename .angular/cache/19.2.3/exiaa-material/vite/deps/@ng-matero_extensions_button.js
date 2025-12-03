import {
  MatProgressSpinner,
  MatProgressSpinnerModule
} from "./chunk-MFLWB2C5.js";
import {
  MatButtonModule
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
  Directive,
  ElementRef,
  Input,
  NgModule,
  Renderer2,
  ViewContainerRef,
  booleanAttribute,
  inject,
  setClassMetadata,
  ɵɵInputTransformsFeature,
  ɵɵNgOnChangesFeature,
  ɵɵdefineDirective,
  ɵɵdefineInjector,
  ɵɵdefineNgModule
} from "./chunk-CF4K7RWI.js";
import "./chunk-6V5G26DK.js";
import "./chunk-FX2F2OLO.js";
import "./chunk-24RI65YR.js";
import "./chunk-MNWOX26N.js";
import "./chunk-PIW2SP2J.js";

// node_modules/@ng-matero/extensions/fesm2022/mtxButton.mjs
var MatButtonLoading = class _MatButtonLoading {
  constructor() {
    this._elementRef = inject(ElementRef);
    this._viewContainerRef = inject(ViewContainerRef);
    this._renderer = inject(Renderer2);
    this.loading = false;
    this.disabled = false;
  }
  ngOnChanges(changes) {
    if (!changes.loading) {
      return;
    }
    if (changes.loading.currentValue) {
      this._elementRef.nativeElement.classList.add("mat-button-loading");
      setTimeout(() => this._elementRef.nativeElement.setAttribute("disabled", ""));
      this.createSpinner();
    } else if (!changes.loading.firstChange) {
      this._elementRef.nativeElement.classList.remove("mat-button-loading");
      setTimeout(() => this._elementRef.nativeElement.removeAttribute("disabled"));
      this.destroySpinner();
    }
  }
  createSpinner() {
    if (!this.spinner) {
      this.spinner = this._viewContainerRef.createComponent(MatProgressSpinner);
      this.spinner.instance.color = this.color;
      this.spinner.instance.diameter = 24;
      this.spinner.instance.mode = "indeterminate";
      this._renderer.appendChild(this._elementRef.nativeElement, this.spinner.instance._elementRef.nativeElement);
    }
  }
  destroySpinner() {
    if (this.spinner) {
      this.spinner.destroy();
      this.spinner = null;
    }
  }
  static {
    this.ɵfac = function MatButtonLoading_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _MatButtonLoading)();
    };
  }
  static {
    this.ɵdir = ɵɵdefineDirective({
      type: _MatButtonLoading,
      selectors: [["", "mat-button", "", "loading", ""], ["", "mat-raised-button", "", "loading", ""], ["", "mat-stroked-button", "", "loading", ""], ["", "mat-flat-button", "", "loading", ""], ["", "mat-icon-button", "", "loading", ""], ["", "mat-fab", "", "loading", ""], ["", "mat-mini-fab", "", "loading", ""]],
      inputs: {
        loading: [2, "loading", "loading", booleanAttribute],
        disabled: [2, "disabled", "disabled", booleanAttribute],
        color: "color"
      },
      features: [ɵɵInputTransformsFeature, ɵɵNgOnChangesFeature]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MatButtonLoading, [{
    type: Directive,
    args: [{
      selector: `[mat-button][loading],
             [mat-raised-button][loading],
             [mat-stroked-button][loading],
             [mat-flat-button][loading],
             [mat-icon-button][loading],
             [mat-fab][loading],
             [mat-mini-fab][loading]`
    }]
  }], null, {
    loading: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    disabled: [{
      type: Input,
      args: [{
        transform: booleanAttribute
      }]
    }],
    color: [{
      type: Input
    }]
  });
})();
var MtxButtonModule = class _MtxButtonModule {
  static {
    this.ɵfac = function MtxButtonModule_Factory(__ngFactoryType__) {
      return new (__ngFactoryType__ || _MtxButtonModule)();
    };
  }
  static {
    this.ɵmod = ɵɵdefineNgModule({
      type: _MtxButtonModule,
      imports: [CommonModule, MatButtonModule, MatProgressSpinnerModule, MatButtonLoading],
      exports: [MatButtonLoading]
    });
  }
  static {
    this.ɵinj = ɵɵdefineInjector({
      imports: [CommonModule, MatButtonModule, MatProgressSpinnerModule]
    });
  }
};
(() => {
  (typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(MtxButtonModule, [{
    type: NgModule,
    args: [{
      imports: [CommonModule, MatButtonModule, MatProgressSpinnerModule, MatButtonLoading],
      exports: [MatButtonLoading]
    }]
  }], null, null);
})();
export {
  MatButtonLoading,
  MtxButtonModule
};
//# sourceMappingURL=@ng-matero_extensions_button.js.map
