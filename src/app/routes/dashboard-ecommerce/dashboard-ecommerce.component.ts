import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, Input, NgZone, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { CourseService } from '../course/course.service';
import { ToastrService } from 'ngx-toastr';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../student/student.service';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatListModule } from '@angular/material/list';
import { AuthService, SettingsService } from '@core';
import { Subscription } from 'rxjs';
import { CustomerService } from '../customer/customer.service';
import { DaashboardEcommerceService } from './daashboard-ecommerce.service';
import { OrderService } from '../pos/order.service';
import { DashboardService } from '../dashboard/dashboard.service';
import { generateFinancialYears } from '@shared/utils/financial-year.util';
import { generateMonthYears } from '@shared/utils/month-year.util';
import { getDateRangeFromSelection } from '@shared/utils/date-range-selection.util';
import { MatDatepicker, MatDatepickerModule } from "@angular/material/datepicker";
@Component({
  selector: 'app-dashboard-ecommerce',
  imports: [
    FormsModule,
    MatSelectModule,
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatListModule,
    ReactiveFormsModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatDatepicker,
    MatDatepickerModule,
    
],
  templateUrl: './dashboard-ecommerce.component.html',
  styleUrl: './dashboard-ecommerce.component.scss',
  providers: [DashboardService] 
})
export class DashboardEcommerceComponent implements OnInit {
  private dialog = inject(MtxDialog);
  private readonly customerService = inject(CustomerService);
  private readonly orderService = inject(OrderService);
  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly ngZone = inject(NgZone);
  private readonly settings = inject(SettingsService);
  private readonly dashboardecommerceSrv = inject(DaashboardEcommerceService);

    private readonly dashboardSrv = inject(DashboardService);
  private readonly auth = inject(AuthService);

  isLoading = false;
  errorMessage = '';
  customers: any;
  years: number[] = [2021, 2022, 2023, 2024, 2025];
  selectedYear: number = 2025;
  charts = this.dashboardecommerceSrv.getCharts();
  notifySubscription = Subscription.EMPTY;
  isShowAlert = true;
  totalRevenue: number = 0;
  revenueProgress: number = 0;
  totalOrders = 0;
orderProgress = 0;
totalCustomers: number = 0;
// totalCustomers = 0;
customerProgress = 0;
  orders: any[] = [];
  totalAmount: number = 0;
  totalProgress: number = 0;
  
  lastSelectedFilterValue: string | null = null; 

  @Input() user: any;

 filterOptions: any[] = [
  { value: 'financialYear', label: 'Financial Year' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'specificDate', label: 'Specific Date' },
  { value: 'dateRange', label: 'Date Range' },
];

  
filter: any = {
  filterBy: 'financialYear',
  financialYear: '',
  month: '',
  specificDate: new Date(),
  fromDate: new Date(),
  toDate: new Date(),
};

  financialYears: any[] = [];
  monthYears: any[] = [];

  specificDate: Date = new Date();
  fromDate: Date = new Date();
  toDate: Date = new Date();

  displayedColumns: string[] = ['position', 'name', 'weight', 'symbol'];
 
  chart1?: ApexCharts;
  chart2?: ApexCharts;

  stats: any;
  businessId: number = 0;
ngOnInit(): void {
  this.auth.user().subscribe(user => {
    this.businessId = user?.businessId || 0;

    this.financialYears = generateFinancialYears();
    this.monthYears = generateMonthYears();

    const now = new Date();
    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

    // ✅ Default to the most recent financial year
    this.filter = {
      filterBy: 'financialYear',
      financialYear: this.getRecentFinancialYear(), // ← set recent FY
      month: `${monthNames[now.getMonth()]}-${now.getFullYear()}`,
      specificDate: now,
      fromDate: now,
      toDate: now,
      businessId: this.businessId
    };

    this.applyOrderFilter();
  });
}

private getRecentFinancialYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec

  // Assume financial year starts in April
  if (month >= 3) {
    // April or later → FY = currentYear - nextYear
    return `${year}-${year + 1}`;
  } else {
    // Before April → FY = previousYear - currentYear
    return `${year - 1}-${year}`;
  }
}


applyOrderFilter() {
  this.isLoading = true;

  const payload = this.getOrderFilterPayload();

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe(
    (res: any) => {
      this.isLoading = false;

      if (res.status && res.data?.orders) {
        const orderList = res.data.orders;

        this.orders = orderList;
        this.errorMessage = '';

        // Update all summary numbers
        this.updateSummaryAndCharts(orderList);
      } else {
        this.orders = [];
        this.resetSummary();
        this.errorMessage = res.message || 'No orders found';
      }
    },
    (error: any) => {
      console.error('Failed to load orders:', error);
      this.isLoading = false;
      this.orders = [];
      this.resetSummary();
      this.errorMessage = 'Failed to load orders';
    }
  );
}

updateSummaryAndCharts(orderList: any[]) {
  // --- Total Revenue & Amount ---
  let totalRevenue = 0;
  let totalAmount = 0;

  orderList.forEach(order => {
    const price = parseFloat(order.totalPrice) || 0;
    const status = (order.status || '').toLowerCase();

    totalAmount += price;
    if (status === 'completed' || status === 'paid') totalRevenue += price;
    else if (status === 'cancelled' || status === 'refunded') totalRevenue -= price;
  });

  this.totalAmount = totalAmount;
  this.totalRevenue = totalRevenue;

  // --- Total Orders ---
  this.totalOrders = new Set(orderList.map(o => o.orderId)).size;

  // --- Total Customers ---
  const emails = orderList.map(o => o.email || o.customerEmail || o.customer?.email).filter(Boolean);
  this.totalCustomers = new Set(emails).size;

  // --- Update Charts ---
  this.updateCharts(orderList);
}

updateCharts(orderList: any[]) {
  // --- Prepare Profit Chart Data (Line Chart) ---
  const profitData = orderList.map(o => ({
    x: new Date(o.orderDate),   // ensure it's a Date for datetime axis
    y: parseFloat(o.totalPrice) || 0
  }));

  const chart1Options: ApexCharts.ApexOptions = {
    chart: { type: 'line', height: 350, toolbar: { show: false } },
    series: [{ name: 'Profit', data: profitData }],
    xaxis: { type: 'datetime' },
    yaxis: { title: { text: 'Amount' } },
    tooltip: { x: { format: 'dd MMM yyyy' } },
  };

  if (this.chart1) {
    // Update existing chart
    this.chart1.updateOptions(chart1Options);
    this.chart1.updateSeries([{ name: 'Profit', data: profitData }]);
  } else {
    // Create and render new chart
    this.chart1 = new ApexCharts(document.querySelector('#chart1'), chart1Options);
    this.chart1.render(); // returns Promise<void>, but we don't assign it
  }

  // --- Prepare Revenue Chart Data (Bar Chart) ---
  const revenueData = orderList.map(o => {
    const status = (o.status || '').toLowerCase();
    return (status === 'completed' || status === 'paid') ? parseFloat(o.totalPrice) || 0 : 0;
  });

  const chart2Options: ApexCharts.ApexOptions = {
    chart: { type: 'bar', height: 350, toolbar: { show: false } },
    series: [{ name: 'Revenue', data: revenueData }],
    xaxis: { categories: orderList.map(o => new Date(o.orderDate).toLocaleDateString()) },
    yaxis: { title: { text: 'Amount' } },
    tooltip: { y: { formatter: (val) => `$${val.toFixed(2)}` } },
  };

  if (this.chart2) {
    this.chart2.updateOptions(chart2Options);
    this.chart2.updateSeries([{ name: 'Revenue', data: revenueData }]);
  } else {
    this.chart2 = new ApexCharts(document.querySelector('#chart2'), chart2Options);
    this.chart2.render();
  }
}


resetSummary() {
  this.totalOrders = 0;
  this.totalAmount = 0;
  this.totalRevenue = 0;
  this.totalCustomers = 0;

  // Clear charts
  if (this.chart1) this.chart1.updateOptions({ series: [{ data: [] }] });
  if (this.chart2) this.chart2.updateOptions({ series: [{ data: [] }] });
}




updateFilteredSummary() {
  const payload = this.getOrderFilterPayload();

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe((res: any) => {
    const orderList = res?.data?.orders || [];

    // 1️⃣ Total Revenue (net revenue)
    let totalRevenue = 0;
    let totalAmount = 0;

    orderList.forEach((order: any) => {
      const price = parseFloat(order.totalPrice) || 0;
      const status = (order.status || '').toLowerCase();

      totalAmount += price; // total of all orders

      if (status === 'completed' || status === 'paid') totalRevenue += price;
      else if (status === 'cancelled' || status === 'refunded') totalRevenue -= price;
    });

    this.totalAmount = totalAmount;
    this.totalRevenue = totalRevenue;

    // 2️⃣ Total Orders (unique orderIds)
    const uniqueOrders = new Set(orderList.map((o: any) => o.orderId));
    this.totalOrders = uniqueOrders.size;

    // 3️⃣ Total Customers (unique emails)
    const emails = orderList
      .map((o: any) => o.email || o.customerEmail || o.customer?.email)
      .filter(Boolean);
    const uniqueEmails = new Set(emails);
    this.totalCustomers = uniqueEmails.size;

  }, (error: any) => {
    console.error('Failed to load filtered summary:', error);
    this.totalAmount = 0;
    this.totalRevenue = 0;
    this.totalOrders = 0;
    this.totalCustomers = 0;
  });
}


loadFilteredOrders() {
  this.isLoading = true;

  const payload = this.getOrderFilterPayload(); 

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe(
    (res: any) => {
      this.isLoading = false;

      if (res.status) {
        this.orders = res.data.orders || [];
        this.totalOrders = res.data.orderCount || 0;
        this.totalAmount = res.data.totalOrderAmount || 0;
        this.totalRevenue = res.data.totalRevenue || 0;
        this.totalCustomers = res.data.totalCustomers || 0;
        this.errorMessage = '';
      } else {
        this.orders = [];
        this.totalOrders = 0;
        this.totalAmount = 0;
        this.totalRevenue = 0;
        this.totalCustomers = 0;
        this.errorMessage = res.message;
      }
    },
    (error: any) => {
      console.error('Failed to load filtered orders:', error);
      this.isLoading = false;
      this.orders = [];
      this.totalOrders = 0;
      this.totalAmount = 0;
      this.totalRevenue = 0;
      this.totalCustomers = 0;
      this.errorMessage = 'Failed to load orders';
    }
  );
}


getOrderFilterPayload() {
  return {
    ...this.filter,
    businessId: this.businessId || 0, // dynamically use the current user's businessId
    fromDate: this.filter.fromDate,
    toDate: this.filter.toDate
  };
}


loadTotalRevenueAndTotal() {
  const payload = this.getOrderFilterPayload();

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe((res: any) => {
    const orderList = res?.data?.orders || [];
    
    let total = 0;    // Sum of all orders
    let revenue = 0;  // Net revenue (completed/paid minus cancelled/refunded)

    orderList.forEach((order: any) => {
      const price = parseFloat(order.totalPrice) || 0;
      const status = (order.status || '').toLowerCase();

      total += price;

      if (status === 'completed' || status === 'paid') revenue += price;
      else if (status === 'cancelled' || status === 'refunded') revenue -= price;
    });

    this.totalAmount = total;
    this.totalRevenue = revenue;

    // Example progress
    const maxRevenueTarget = 100000;
    const maxTotalTarget = 200000;

    this.revenueProgress = Math.min((this.totalRevenue / maxRevenueTarget) * 100, 100);
    this.totalProgress = Math.min((this.totalAmount / maxTotalTarget) * 100, 100);
  });
}


loadTotalOrders() {
  const payload = this.getOrderFilterPayload();

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe((res: any) => {
    const orderList = res?.data?.orders || [];

    // Count unique orders
    const uniqueOrders = new Set(orderList.map((o: any) => o.orderId));
    this.totalOrders = uniqueOrders.size;

    // Example progress (max 1000 orders)
    this.orderProgress = Math.min((this.totalOrders / 1000) * 100, 100);
  });
}


loadTotalCustomers() {
  const payload = this.getOrderFilterPayload();

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe((res: any) => {
    const orderList = res?.data?.orders || [];

    const emails = orderList
      .map((o: any) => o.email || o.customerEmail || o.customer?.email)
      .filter(Boolean);

    const uniqueEmails = new Set(emails);
    this.totalCustomers = uniqueEmails.size;
  });
}



  loadAllOrders() {
  this.isLoading = true;

  const payload = {
    ...this.filter,        // pass current filters (financialYear, month, etc.)
    businessId: this.businessId
  };

  this.dashboardSrv.getOrdersWithFilter(payload).subscribe(
    (res: any) => {
      if (res.status) {
        // orders for the table
        this.orders = res.data.orders || [];

        // update cards
        this.totalOrders = res.data.orderCount || 0;
        this.totalAmount = res.data.totalOrderAmount || 0;
        this.totalRevenue = res.data.totalRevenue || 0;
        this.totalCustomers = res.data.totalCustomers || 0;

        this.errorMessage = '';
      } else {
        // no orders found for that filter
        this.orders = [];
        this.totalOrders = 0;
        this.totalAmount = 0;
        this.totalRevenue = 0;
        this.totalCustomers = 0;
        this.errorMessage = res.message;
      }
      this.isLoading = false;
    },
    (error: any) => {
      console.error('Failed to load filtered orders:', error);
      this.orders = [];
      this.errorMessage = 'Failed to load orders';
      this.isLoading = false;
    }
  );
}



  
  // ngAfterViewInit() {
  //   this.ngZone.runOutsideAngular(() => this.initCharts());
  // }

  ngOnDestroy() {
    this.chart1?.destroy();
    this.chart2?.destroy();

    this.notifySubscription.unsubscribe();
  }

  // initCharts() {
  //   this.chart1 = new ApexCharts(document.querySelector('#chart1'), this.charts[0]);
  //   this.chart1?.render();
  //   this.chart2 = new ApexCharts(document.querySelector('#chart2'), this.charts[1]);
  //   this.chart2?.render();

  //   this.updateCharts();
  // }

  // updateCharts() {
  //   const isDark = this.settings.getThemeColor() == 'dark';

  //   this.chart1?.updateOptions({
  //     chart: {
  //       foreColor: isDark ? '#ccc' : '#333',
  //     },
  //     tooltip: {
  //       theme: isDark ? 'dark' : 'light',
  //     },
  //     grid: {
  //       borderColor: isDark ? '#5a5a5a' : '#e1e1e1',
  //     },
  //   });

  //   this.chart2?.updateOptions({
  //     chart: {
  //       foreColor: isDark ? '#ccc' : '#333',
  //     },
  //     plotOptions: {
  //       radar: {
  //         polygons: {
  //           strokeColors: isDark ? '#5a5a5a' : '#e1e1e1',
  //           connectorColors: isDark ? '#5a5a5a' : '#e1e1e1',
  //           fill: {
  //             colors: isDark ? ['#2c2c2c', '#222'] : ['#f2f2f2', '#fff'],
  //           },
  //         },
  //       },
  //     },
  //     tooltip: {
  //       theme: isDark ? 'dark' : 'light',
  //     },
  //   });
  // }

  onAlertDismiss() {
    this.isShowAlert = false;
  }
}
