import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, NgZone, OnInit, Renderer2 } from '@angular/core';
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
import { DaashboardEducationService } from './daashboard-education.service';
import { SettingsService } from '@core';
import { Subscription } from 'rxjs';
import { LeadService } from '../lead/lead.service';
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-dashboard-education',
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
    MatIconModule
  ],
  templateUrl: './dashboard-education.component.html',
  styleUrl: './dashboard-education.component.scss',
})
export class DashboardEducationComponent implements OnInit {
  private dialog = inject(MtxDialog);
  private readonly courseService = inject(CourseService);
  private readonly studentService = inject(StudentService);
  private readonly leadService = inject(LeadService);

  private readonly toastService = inject(ToastrService);
  private fb = inject(FormBuilder);
  private readonly el = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly ngZone = inject(NgZone);
  private readonly settings = inject(SettingsService);
  private readonly dashboardeducationSrv = inject(DaashboardEducationService);




  chart1?: ApexCharts;

  notifySubscription = Subscription.EMPTY;
  isShowAlert = true;

  charts = this.dashboardeducationSrv.getCharts();
  followUpLeads: any[] = [];
  courseForm: FormGroup;
  filter: any = {};
  academicYears: string[] = [];
  courses: any;
  students: any;
  lead: any;
  selectedBirthdayFilter: string = 'all';
  filteredBirthdayStudents: any[] = [];
  totalFee: number = 0;
  selectedCourse: string = '';
  isLoading = false;
  errorMessage = '';
  totalAdmissions: number = 0;
  ProgressValue: number = 0;
  totalRevenue: number = 0;
  progressValue: number = 0;
  totalDue: number = 0;
  totalLead: number = 0;
  totalFollow: number = 0;





  ngOnInit() {
    this.generateAcademicYears(2000);
    this.setSelectedAcademicYear();
    this.loadLeadList();
    this.loadAllCourses();
    this.loadAllStudents();
    this.loadTotalDue();
    this.loadTotalRevenue();
    this.loadTotalAdmissions();
    this.filteredBirthdayStudents = this.students;
    this.notifySubscription = this.settings.notify.subscribe(() => {
      this.updateCharts();
    });
  }

  loadTotalAdmissions() {
    this.studentService.getAllStudent().subscribe((res: any) => {
      const admissionList = res.data;

      if (admissionList && admissionList.length > 0) {
        // Extract unique admission IDs using a Set
        const uniqueAdmissions = new Set(admissionList.map((student: any) => student.admissionId));

        // Total admissions based on unique admissionId
        this.totalAdmissions = uniqueAdmissions.size;

        // Progress calculation
        this.ProgressValue = Math.min((this.totalAdmissions / 1000) * 100, 100);
      }
    });
  }

loadLeadList() {
  this.leadService.getAllLead().subscribe((res: any) => {
    const leadList = res.data;

    if (leadList && leadList.length > 0) {
      // Total unique leads (all statuses)
      const uniqueLead = new Set(leadList.map((lead: any) => lead.leadId));
      this.totalLead = uniqueLead.size;

      // Filter leads with status "FollowUp"
      const followUpLeads = leadList.filter((lead: any) => lead.status === 'FollowUp');
      const uniqueFollowUpLeads = new Set(followUpLeads.map((lead: any) => lead.leadId));

      this.totalFollow = uniqueFollowUpLeads.size;

      // Save the follow-up leads list for display
      this.followUpLeads = followUpLeads;

      // Progress bar calculation based on follow-ups
      this.ProgressValue = Math.min((this.totalFollow / 1000) * 100, 100);
    }
  });
}





  loadTotalRevenue() {
    this.courseService.getAll().subscribe((res: any) => {
      const courseList = res.data;
      if (courseList && courseList.length > 0) {

        // Sum all course prices (you can use finalPrice if needed instead of price)
        this.totalRevenue = courseList.reduce((sum: number, course: any) => sum + +course.finalPrice, 0);

        // Set progress bar value (adjust denominator for max expected revenue)
        this.progressValue = Math.min((this.totalRevenue / 1000000) * 100, 100); // Example: max = ₹10 lakh
      }
    });
  }


  loadTotalDue() {
    this.courseService.getAllFee().subscribe((res: any) => {
      const feeList = res.data; // Assuming response structure is { data: [...] }
      if (feeList && feeList.length > 0) {
        // Sum all amounts
        this.totalDue = feeList.reduce((sum: number, fee: any) => sum + +fee.amount, 0);
        // Optional: Calculate progress bar percentage
        this.progressValue = Math.min((this.totalDue / 1000000) * 100, 100); // Example based on 10 lakh
      }
    });
  }

  filterBirthdays() {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    this.filteredBirthdayStudents = this.students.filter(student => {
      const studentDate = new Date(student.birthDate);

      const isToday =
        studentDate.getDate() === today.getDate() && studentDate.getMonth() === today.getMonth();

      const isTomorrow =
        studentDate.getDate() === tomorrow.getDate() &&
        studentDate.getMonth() === tomorrow.getMonth();

      if (this.selectedBirthdayFilter === 'today') return isToday;
      if (this.selectedBirthdayFilter === 'tomorrow') return isTomorrow;
      return true; // 'all'
    });
  }

  loadAllCourses() {
    this.isLoading = true;
    this.courseService.getAll().subscribe(
      data => {
        console.log('Courses:', data);
        this.courses = data.data;
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load courses';
        this.isLoading = false;
      }
    );
  }

  loadAllStudents() {
    this.isLoading = true;
    this.studentService.getAllStudent().subscribe(
      data => {
        console.log('Students:', data);
        this.students = data.data;
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load courses';
        this.isLoading = false;
      }
    );
  }


/*************  ✨ Windsurf Command ⭐  *************/
/**
 * Loads all leads from the lead service and updates the component state.
 * Sets the loading state before making the request and resets it after receiving the response.
/*******  7cff04ee-8bb5-4abd-aba8-db7f458766e1  *******/    loadAllLead() {
    this.isLoading = true;
    this.leadService.getAllLead().subscribe(
      data => {
        console.log('Lead:', data);
        this.lead = data.data;
        this.isLoading = false;
      },
      error => {
        this.errorMessage = 'Failed to load courses';
        this.isLoading = false;
      }
    );
  }

  CourseChange(event: any) {
    console.log(event);
    const courseArray = event.value;

    this.courses.forEach(course => {
      if (courseArray.includes(course.courseName)) {
        course.fees.forEach((fee: { amount: number }) => {
          this.totalFee += fee.amount;
        });
      }
    });
  }

  getCourseName(courseId: number): string {
    const course = this.courses.find(c => c.courseId === courseId);
    return course ? course.itemName : 'N/A';
  }
  generateAcademicYears(startYear: number): void {
    const currentYear = new Date().getFullYear();
    let year = startYear;

    // Loop through the years to generate academic years
    while (year <= currentYear) {
      let nextYear = year + 1;
      let academicYear = `${year}-${nextYear}`;
      this.academicYears.push(academicYear);
      year++;
    }
  }

  setSelectedAcademicYear(): void {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    let selectedYear = '';

    if (currentMonth >= 4) {
      selectedYear = `${currentYear}-${currentYear + 1}`;
    } else {
      selectedYear = `${currentYear - 1}-${currentYear}`;
    }

    this.filter.academicYear = selectedYear;
  }

  ngAfterViewInit() {
    this.ngZone.runOutsideAngular(() => this.initCharts());
  }

  ngOnDestroy() {
    this.chart1?.destroy();
    this.notifySubscription.unsubscribe();
  }

  initCharts() {
    this.chart1 = new ApexCharts(document.querySelector('#chart1'), this.charts[0]);
    this.chart1?.render();
    this.updateCharts();
  }

  updateCharts() {
    const isDark = this.settings.getThemeColor() === 'dark';

    this.chart1?.updateOptions({
      chart: {
        foreColor: isDark ? '#ccc' : '#333',
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light',
      },
      grid: {
        borderColor: isDark ? '#5a5a5a' : '#e1e1e1',
      },
    });
  }

  viewStudentDetails(student: any) {
  console.log('Viewing student details:', student);
  // Show details in a modal or navigate as needed
}


  onAlertDismiss() {
    this.isShowAlert = false;
  }
}
