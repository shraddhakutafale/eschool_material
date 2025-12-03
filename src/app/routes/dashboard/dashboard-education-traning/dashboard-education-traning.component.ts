import {
  AfterViewInit,
  Component,
  Input,
  OnInit,
  inject,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { AuthService, SettingsService } from '@core';
import { MtxProgressModule } from '@ng-matero/extensions/progress';
import { forkJoin, Subscription } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { generateFinancialYears } from '@shared/utils/financial-year.util';
import { generateMonthYears } from '@shared/utils/month-year.util';
import { getDateRangeFromSelection } from '@shared/utils/date-range-selection.util';
import { DashboardService } from '../dashboard.service';
import { SelectionModel } from '@angular/cdk/collections';
import { StudentService } from 'app/routes/student/student.service';
import { CourseService } from 'app/routes/course/course.service';
import { NgApexchartsModule } from 'ng-apexcharts';
import {
  ApexChart,
  ApexAxisChartSeries,
  ApexXAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexStroke,
  ApexGrid,
  ApexPlotOptions,
  ApexFill
} from "ng-apexcharts";
export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title?: ApexTitleSubtitle;
  dataLabels?: ApexDataLabels;
  stroke?: ApexStroke;
  grid?: ApexGrid;
  plotOptions?: ApexPlotOptions;
  fill?: ApexFill;
};

@Component({
  selector: 'app-dashboard-education-traning',
  providers: [DashboardService],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatListModule,
    MatGridListModule,
    MatTableModule,
    MatTabsModule,
    MtxProgressModule,
    MatToolbarModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDatepickerModule,
    MatInputModule,
    NgApexchartsModule
    
  ],
  templateUrl: './dashboard-education-traning.component.html',
  styleUrl: './dashboard-education-traning.component.scss',
})
export class DashboardEducationTraningComponent  {
  private readonly settings = inject(SettingsService);
  private readonly dashboardSrv = inject(DashboardService);
  private readonly studentService = inject(StudentService);
  private readonly auth = inject(AuthService);
  private readonly courseService = inject(CourseService);

  @Input() user: any;
   academicYears: string[] = [];
    selectedAcademicYear = '';
    businessSub!: Subscription;
    dataSource = new MatTableDataSource<any>([]);
    selection = new SelectionModel<any>(true, []);
    isLoading = true;
    totalRecords = 0;
    pageSize = 10;
    page = 0;
    sortField = 'student_mst.studentId';
    sortOrder = 'desc';
    searchTerm = '';
    showFields = false;
    courses = [];
    errorMessage = '';
    totalStudents = 0;
    presentStudents = 0;
    absentStudents = 0;
    chart1?: ApexCharts; 
    chart2?: ApexCharts;
    studentProgress = 0;
      totalRevenue = 0;
    paidRevenue = 0;
    balanceRevenue = 0;
    totalFees: number = 0;
balanceFees: number = 0;


    // Chart 1 (Monthly Attendance)
   chart1Options: {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title?: ApexTitleSubtitle;
  dataLabels?: ApexDataLabels;
} = {
  series: [],
  chart: { type: 'bar', height: 350 },
  xaxis: { categories: [] },
  title: { text: '' },
  dataLabels: { enabled: true }
};


    // Chart 2 (Status Pie)
    chart2Options: {
  series: number[];
  chart: ApexChart;
  labels: string[];
  title?: ApexTitleSubtitle;
  dataLabels?: ApexDataLabels;
  fill?: ApexFill;
} = {
  series: [],
  chart: { type: 'pie', height: 350 },
  labels: [],
  title: { text: '' },
  dataLabels: { enabled: true },
  fill: { opacity: 0.8 }
};
    // Revenue Chart
    chartRevenueOptions: {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title?: ApexTitleSubtitle;
  dataLabels?: ApexDataLabels;
  legend?: any;
  plotOptions?: ApexPlotOptions;
  fill?: ApexFill;
} = {
  series: [],
  chart: { type: 'bar', height: 350 },
  xaxis: { categories: [] },
  title: { text: '' },
  dataLabels: { enabled: true },
  legend: { position: 'top' },
  plotOptions: { bar: { horizontal: false, columnWidth: '50%' } },
  fill: { opacity: 1 }
};
  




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
  messages = this.dashboardSrv.getMessages();
  charts = this.dashboardSrv.getCharts();
  stats: any;
  businessId: number = 0;
  notifySubscription = Subscription.EMPTY;

 ngOnInit(): void {
  this.auth.user().subscribe(user => {
    this.businessId = user?.businessId || 0;
    this.financialYears = generateFinancialYears();
    this.monthYears = generateMonthYears();
    this.setSelectedAcademicYear();
    this.setFilterDatesByDefault();
    
    const now = new Date();
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    this.filter.month = `${monthNames[now.getMonth()]}-${now.getFullYear()}`;

    // 🔹 Load courses & students properly in one call
    this.loadCoursesAndStudentsProperly();
  });
}

setFilterDatesByDefault() {
  if (this.filter.filterBy === 'financialYear' && this.filter.financialYear) {
    const [fromYear, toYear] = this.filter.financialYear.split('-');
    this.filter.fromDate = new Date(`${fromYear}-04-01`);
    this.filter.toDate = new Date(`${toYear}-03-31`);
    this.filter.toDate.setHours(23, 59, 59, 999);
  } else if (this.filter.filterBy === 'monthly' && this.filter.month) {
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const [monthName, year] = this.filter.month.split('-');
    const monthIndex = monthNames.indexOf(monthName);
    this.filter.fromDate = new Date(Number(year), monthIndex, 1);
    this.filter.toDate = new Date(Number(year), monthIndex + 1, 0, 23, 59, 59);
  }
}

// loadCoursesAndStudentsProperly(): void {
//   this.isLoading = true;

//   // Step 1: Load Courses
//   this.courseService.getAll().subscribe({
//     next: (res: any) => {
//       this.courses = res.data || [];

//       // Step 2: Load Students
//       const params = {
//         page: this.page + 1,
//         perPage: this.pageSize,
//         sortField: this.sortField,
//         sortOrder: this.sortOrder,
//         search: this.searchTerm,
//         filter: this.filter,
//         businessId: this.businessId
//       };

//       this.studentService.getAllStudentAddmissionPaging(params).subscribe({
//         next: (res: any) => {
//           const students = res.data.map(student => {
//             student.shifts = student.shifts ? [...student.shifts] : [];
//             return student;
//           });

//           this.dataSource.data = students;
//           this.totalRecords = res.pagination.totalItems;
//           this.page = res.pagination.currentPage - 1;
//           this.pageSize = res.pagination.perPage;

//           // Step 3: Setup all charts **after both courses & students are ready**
//           this.prepareAllCharts();

//           this.isLoading = false;
//         },
//         error: () => {
//           this.dataSource.data = [];
//           this.isLoading = false;
//         }
//       });
//     },
//     error: () => {
//       this.courses = [];
//       this.isLoading = false;
//     }
//   });
// }
prepareAllCharts() {
  this.prepareMonthlyRevenueChart();

  this.prepareOverallRevenuePie();

  this.setupRevenueChart();
}

 parseValidDate(dateStr: string | null): Date | null {
    if (!dateStr || dateStr === "0000-00-00" || dateStr.trim() === "") return null;

    const cleanDate = dateStr.split(' ')[0];

    // Format YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      const d = new Date(cleanDate + 'T00:00:00');
      return isNaN(d.getTime()) ? null : d;
    }

    // Format DD/MM/YYYY
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(cleanDate)) {
      const [dd, mm, yyyy] = cleanDate.split('/');
      const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
      return isNaN(d.getTime()) ? null : d;
    }

    // Fallback
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d;
  }

loadStudentList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: this.businessId
  };

  this.studentService.getAllStudentAddmissionPaging(params).subscribe({
    next: (res: any) => {
      let students = res.data || [];

      // Apply date filter
      const from = this.filter.fromDate ? new Date(this.filter.fromDate) : null;
      const to = this.filter.toDate ? new Date(this.filter.toDate) : null;
      if (to) to.setHours(23, 59, 59, 999);

      if (from && to) {
        students = students.filter(student => {
          const regDate = this.parseValidDate(student.registeredDate);
          const dueDate = this.parseValidDate(student.dueDate);
          const inRange = (date: Date | null) => date ? date >= from && date <= to : false;
          return inRange(regDate) || inRange(dueDate);
        });
      }

      // Remove duplicates
      students = students.filter(
        (value, index, self) => index === self.findIndex(s => s.studentId === value.studentId)
      );

      // Parse courses and fees properly
      students.forEach(student => {
        let courseIds: any = student.selectedCourses;
        if (!courseIds) courseIds = [];
        else if (typeof courseIds === 'string') {
          try { courseIds = JSON.parse(courseIds); } 
          catch { courseIds = courseIds.split(',').map(id => id.trim()); }
        }
        if (!Array.isArray(courseIds)) courseIds = [courseIds];

        student.selectedCoursesArray = courseIds.map(String);

        // Map course names
        student.selectedCourseNames = student.selectedCoursesArray
          .map(cid => this.courses.find(c => String(c.itemId) === String(cid))?.itemName)
          .filter(Boolean)
          .join(', ');

        // Ensure fees array
        student.feesArray = Array.isArray(student.fees) ? student.fees.map(f => parseFloat(f) || 0) : [0];

        // Paid amount
        student.paidAmount = parseFloat(student.paidAmount || '0');
      });

      this.dataSource.data = students;
      this.totalRecords = students.length;

      // Compute dashboard totals
      this.totalStudents = students.length;
      this.totalFees = students.reduce((sum, s) => sum + s.feesArray.reduce((a, b) => a + b, 0), 0);
      this.paidRevenue = students.reduce((sum, s) => sum + s.paidAmount, 0);
      this.balanceFees = this.totalFees - this.paidRevenue;

      // Update charts dynamically
      this.prepareMonthlyRevenueChart();
      this.prepareOverallRevenuePie();
      this.setupRevenueChart();

      this.isLoading = false;
    },
    error: () => {
      this.dataSource.data = [];
      this.totalStudents = 0;
      this.totalFees = 0;
      this.paidRevenue = 0;
      this.balanceFees = 0;
      this.isLoading = false;
    }
  });
}



prepareMonthlyRevenueChart() {
  if (!this.dataSource.data.length) return;

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthLabels: string[] = [];
  const paidCounts: number[] = [];
  const balanceCounts: number[] = [];
  const totalCounts: number[] = [];

  const studentsByMonth = new Map<string, any[]>();
  this.dataSource.data.forEach(student => {
    const regDate = this.parseValidDate(student.registeredDate);
    if (regDate) {
      const monthKey = `${monthNames[regDate.getMonth()]}-${regDate.getFullYear()}`;
      if (!studentsByMonth.has(monthKey)) studentsByMonth.set(monthKey, []);
      studentsByMonth.get(monthKey)?.push(student);
    }
  });

  const sortedMonths = Array.from(studentsByMonth.keys()).sort((a, b) => {
    const [mA, yA] = a.split('-');
    const [mB, yB] = b.split('-');
    return new Date(`${yA}-${monthNames.indexOf(mA)+1}-01`).getTime() -
           new Date(`${yB}-${monthNames.indexOf(mB)+1}-01`).getTime();
  });

  sortedMonths.forEach(month => {
    monthLabels.push(month);
    const monthStudents = studentsByMonth.get(month) || [];

    const paid = monthStudents.reduce((sum, s) => sum + parseFloat(s.paidAmount || '0'), 0);
    const total = monthStudents.reduce((sum, s) => {
      const fees = Array.isArray(s.fees) ? s.fees.map(f => parseFloat(f) || 0) : [0];
      return sum + fees.reduce((a, b) => a + b, 0);
    }, 0);
    const balance = total - paid;

    paidCounts.push(paid);
    balanceCounts.push(balance);
    totalCounts.push(total);
  });

  this.chart1Options = {
    series: [
      { name: 'Paid', data: paidCounts },
      { name: 'Balance', data: balanceCounts },
      { name: 'Total', data: totalCounts }
    ],
    chart: { type: 'bar', height: 350 },
    xaxis: { categories: monthLabels },
    title: { text: 'Monthly / Year-wise Revenue' },
    dataLabels: { enabled: true }
  };
}
prepareOverallRevenuePie() {
  const students = this.dataSource.data;
  const totalPaid = students.reduce((sum, s) => sum + parseFloat(s.paidAmount || '0'), 0);
  const totalFee = students.reduce((sum, s) => {
    const fees = Array.isArray(s.fees) ? s.fees.map(f => parseFloat(f) || 0) : [0];
    return sum + fees.reduce((a, b) => a + b, 0);
  }, 0);
  const totalBalance = totalFee - totalPaid;

  this.chart2Options = {
    series: [totalPaid, totalBalance, totalFee],
    chart: { type: 'pie', height: 350 },
    labels: ['Paid', 'Balance', 'Total'],
    title: { text: 'Overall Revenue Distribution' },
    dataLabels: { enabled: true },
    fill: { opacity: 0.8 }
  };
}


applyFilter() {
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  switch(this.filter.filterBy) {
    case 'financialYear':
      if (this.filter.financialYear) {
        const [fromYear, toYear] = this.filter.financialYear.split('-');
        this.filter.fromDate = new Date(`${fromYear}-04-01`);
        this.filter.toDate = new Date(`${toYear}-03-31`);
      }
      break;

    case 'monthly':
      if (this.filter.month) {
        const [monthName, year] = this.filter.month.split('-');
        const monthIndex = monthNames.indexOf(monthName);
        this.filter.fromDate = new Date(Number(year), monthIndex, 1);
        this.filter.toDate = new Date(Number(year), monthIndex + 1, 0, 23, 59, 59);
      }
      break;

    case 'specificDate':
      if (this.filter.specificDate) {
        this.filter.fromDate = new Date(this.filter.specificDate);
        this.filter.toDate = new Date(this.filter.specificDate);
        this.filter.toDate.setHours(23, 59, 59, 999);
      }
      break;

    case 'dateRange':
      if (this.filter.fromDate && this.filter.toDate) {
        this.filter.toDate.setHours(23, 59, 59, 999);
      }
      break;
  }

  // Reload students
  this.loadStudentList();

  // Optionally, fetch stats
  const payload: any = { businessId: this.businessId };
  this.getStats(payload);
}


  loadCourses(): Promise<void> {
    return new Promise((resolve) => {
      this.courseService.getAll().subscribe({
        next: (res: any) => {
          this.courses = res.data || [];
          resolve();
        },
        error: () => {
          this.courses = [];
          resolve();
        }
      });
      this.setupRevenueChart();
      this.loadStudentList();
    });
  }


  loadList() {
  this.isLoading = true;

  const params = {
    page: this.page + 1,
    perPage: this.pageSize,
    sortField: this.sortField,
    sortOrder: this.sortOrder,
    search: this.searchTerm,
    filter: this.filter,
    businessId: parseInt(this.businessId as any, 10) || 0
  };

  this.studentService.getAllStudentAddmissionPaging(params).subscribe(res => {
    const processedData = res.data.map(student => {
      // ✅ Avoid shared reference for shifts
      student.shifts = student.shifts ? [...student.shifts] : [];

      return student;
    });

    console.log(
      'Processed student data with itemName:',
      processedData.map(s => ({ name: s.firstName, itemName: s.itemName }))
    );

    this.dataSource.data = processedData;
    this.totalRecords = res.pagination.totalItems;
    this.page = res.pagination.currentPage - 1;
    this.pageSize = res.pagination.perPage;
    this.isLoading = false;
  });
}

prepareRevenueData() {
  // Map courses to revenue
  const revenueData = this.courses.map(course => {
    const courseStudents = this.dataSource.data.filter(s => s.itemId == course.itemId);

    const totalCourseFee = courseStudents.reduce((sum, s) => {
      const fees = s.fees ? s.fees.map(f => parseFloat(f)) : [0];
      return sum + fees.reduce((a, b) => a + b, 0);
    }, 0);

    const totalPaid = courseStudents.reduce((sum, s) => sum + (s.paidAmount || 0), 0);

    const totalBalance = totalCourseFee - totalPaid;

    return {
      courseName: course.itemName,
      totalFee: totalCourseFee,
      paid: totalPaid,
      balance: totalBalance
    };
  });

  return revenueData;
}

loadCoursesAndStudentsProperly(): void {
  this.isLoading = true;

  // Use forkJoin to wait for both API calls
  forkJoin({
    courses: this.courseService.getAll(),
    students: this.studentService.getAllStudentAddmissionPaging({
      page: this.page + 1,
      perPage: this.pageSize,
      sortField: this.sortField,
      sortOrder: this.sortOrder,
      search: this.searchTerm,
      filter: this.filter,
      businessId: this.businessId
    })
  }).subscribe({
    next: ({ courses, students }) => {
      // 1️⃣ Courses
      this.courses = courses.data || [];

      const studentList = (students.data || []).map(student => {
  student.shifts = student.shifts ? [...student.shifts] : [];

  // Normalize isActive
  student.isActive = student.isActive === '1' || student.isActive === 1 ? '1' : '0';

  // Normalize selectedCourses
  let courseIds: any = student.selectedCourses || [];
  if (typeof courseIds === 'string') {
    try { 
      courseIds = JSON.parse(courseIds); 
    } catch { 
      courseIds = courseIds.split(',').map(id => id.trim()); 
    }
  }
  if (!Array.isArray(courseIds)) courseIds = [courseIds];
  student.selectedCoursesArray = courseIds.map(String);
  student.selectedCourseNames = student.selectedCoursesArray
    .map(cid => this.courses.find(c => String(c.itemId) === String(cid))?.itemName)
    .filter(Boolean)
    .join(', ');

  // Normalize fees
  student.feesArray = Array.isArray(student.fees) ? student.fees.map(f => parseFloat(f) || 0) : [0];

  // Paid amount
  student.paidAmount = parseFloat(student.paidAmount || '0');

  // --- Fix attendance ---
  if (typeof student.attendance === 'string') {
    try { 
      student.attendance = JSON.parse(student.attendance); 
    } catch { 
      student.attendance = []; 
    }
  } else if (!Array.isArray(student.attendance)) {
    student.attendance = [];
  }

  student.attendanceMap = {};
  student.attendance.forEach(att => {
    if(att && att.courseId) student.attendanceMap[String(att.courseId)] = att.status || 'Absent';
  });

  const attendanceStatuses = Object.values(student.attendanceMap);
  student.status = attendanceStatuses.length
    ? attendanceStatuses.includes('Present') ? 'Present' : 'Absent'
    : 'Absent';

  return student;
});


      this.dataSource.data = studentList;
      this.totalRecords = studentList.length;

      // Dashboard totals
      this.totalStudents = studentList.length;
      this.totalFees = studentList.reduce((sum, s) => sum + s.feesArray.reduce((a, b) => a + b, 0), 0);
      this.paidRevenue = studentList.reduce((sum, s) => sum + s.paidAmount, 0);
      this.balanceFees = this.totalFees - this.paidRevenue;

      // 🔹 Prepare charts after data is ready
      this.prepareMonthlyRevenueChart();
      this.prepareOverallRevenuePie();
      this.setupRevenueChart();

      this.isLoading = false;
    },
    error: () => {
      this.courses = [];
      this.dataSource.data = [];
      this.totalStudents = 0;
      this.totalFees = 0;
      this.paidRevenue = 0;
      this.balanceFees = 0;
      this.isLoading = false;
    }
  });
}


setupRevenueChart() {
  if (!this.courses || !this.dataSource?.data) return;

  const revenueData = this.courses.map(course => {
    // Students assigned to this course
    const courseStudents = this.dataSource.data.filter(student => {
      let selectedCourseIds: any = student.selectedCourses;

      if (!selectedCourseIds) return false;

      if (typeof selectedCourseIds === 'string') {
        try { 
          selectedCourseIds = JSON.parse(selectedCourseIds); 
        } catch { 
          selectedCourseIds = selectedCourseIds.split(','); 
        }
      }

      if (!Array.isArray(selectedCourseIds)) selectedCourseIds = [selectedCourseIds];

      // Ensure comparison is string
      return selectedCourseIds.map(String).includes(String(course.itemId));
    });

    // Sum fees properly
    const totalFee = courseStudents.reduce((sum, s) => {
      const feesArray = Array.isArray(s.fees) ? s.fees.map(f => parseFloat(f) || 0) : [0];
      return sum + feesArray.reduce((a, b) => a + b, 0);
    }, 0);

    const paidAmount = courseStudents.reduce((sum, s) => sum + parseFloat(s.paidAmount || '0'), 0);
    const balance = totalFee - paidAmount;

    return { courseName: course.itemName || 'Unnamed Course', totalFee, paidAmount, balance };
  }).filter(c => c.totalFee > 0 || c.paidAmount > 0 || c.balance > 0);

  // Build chart options
  this.chartRevenueOptions = {
    series: [
      { name: 'Paid', data: revenueData.map(d => d.paidAmount) },
      { name: 'Balance', data: revenueData.map(d => d.balance) },
      { name: 'Total Fee', data: revenueData.map(d => d.totalFee) }
    ],
    chart: { type: 'bar', height: 400, stacked: true },
    plotOptions: { bar: { horizontal: false, columnWidth: '50%' } },
    xaxis: { categories: revenueData.map(d => d.courseName) },
    title: { text: 'Revenue per Course' },
    dataLabels: { enabled: true },
    legend: { position: 'top' },
    fill: { opacity: 0.9 }
  };
}





  getStats(payload: any) {
    this.isLoading = true;
    this.dashboardSrv.getStatsForInstitute(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if(res.status){
          const data = res.data;
          
        } else {
          this.errorMessage = res.message || 'Error fetching stats';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Error fetching stats';
        console.error(err);
      }
    });
  }


  /** Convert input string to date range */
  getDateRangeFromSelection(input: string | Date, mode: string) {

  }

  /** Default filter */
  getDefaultFilter() {
    return {
      fromDate: this.filter.fromDate,
      toDate: this.filter.toDate
    };
  }



  ngOnDestroy(): void {
    this.notifySubscription.unsubscribe();
  }

  setSelectedAcademicYear() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  this.filter.financialYear = month >= 3 ? `${year}-${year+1}` : `${year-1}-${year}`;
}


  /** Generate financial years */
 generateFinancialYears(): string[] {
  const currentYear = new Date().getFullYear();
  return Array.from({length: 11}, (_, i) => `${currentYear-5 + i}-${currentYear-5 + i + 1}`);
}

generateMonthYears(): string[] {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const years = [];
  const currentYear = new Date().getFullYear();
  for(let y=currentYear-2; y<=currentYear+2; y++){
    months.forEach(m => years.push(`${m}-${y}`));
  }
  return years;
}

}