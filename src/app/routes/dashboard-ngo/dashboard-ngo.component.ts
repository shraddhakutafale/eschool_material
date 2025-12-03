import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, NgZone, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatListModule } from '@angular/material/list';
import { DaashboardNgoService } from './daashboard-ngo.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { Subscription } from 'rxjs';
import { SettingsService } from '@core';
import { MemberService } from '../member/member.service';
import { DonationService } from '../donation/donation.service';

@Component({
  selector: 'app-dashboard-ngo',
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
  ],
  templateUrl: './dashboard-ngo.component.html',
  styleUrl: './dashboard-ngo.component.scss'
})
export class DashboardNgoComponent implements OnInit  {

    private dialog = inject(MtxDialog);
    private readonly ngZone = inject(NgZone);
    private readonly settings = inject(SettingsService);
    private readonly memberservice = inject(MemberService);
    private readonly donationservice = inject(DonationService);
    private readonly toastService = inject(ToastrService);
    private fb = inject(FormBuilder);
    private readonly el = inject(ElementRef);
    private readonly renderer = inject(Renderer2);
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly dashboardeducationSrv = inject(DaashboardNgoService);

    chart1?: ApexCharts;
    notifySubscription = Subscription.EMPTY;
    isShowAlert = true;
    charts = this.dashboardeducationSrv.getCharts();
    filter: any = {};
    academicYears: string[] = [];
    members: any[] = [];
    courses: any;
    students: any;
    selectedBirthdayFilter: string = 'all';
    filteredBirthdayStudents: any[] = [];
    totalFee: number = 0;
    selectedCourse: string = '';
    isLoading = false;
    errorMessage = '';
    totalMembers: number = 0;
    memberProgress: number = 0;
    totalDonations: number = 0;
    donationProgress: number = 0;
    totalRevenue: number = 0;
    revenueProgress: number = 0;


    ngOnInit() {
      this.generateAcademicYears(2000);
      this.setSelectedAcademicYear();
      this.loadTotalMembers();
      this.loadTotalDonation();
      this.calculateTotalRevenue(); // 👈 Add this line
      this.loadAllMembers();
      this.filteredBirthdayStudents = this.students;
      this.notifySubscription = this.settings.notify.subscribe(() => {
        this.updateCharts();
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
        return true;
      });
    }



    loadAllMembers() {
      this.isLoading = true;

      this.memberservice.getAllMember().subscribe(
        (res: any) => {
          this.members = res.data;
          this.isLoading = false;
        },
        error => {
          this.errorMessage = 'Failed to load members';
          this.isLoading = false;
        }
      );
    }

    loadTotalMembers() {
      this.memberservice. getAllMember().subscribe((res: any) => {
        const memberList = res.data;

        if (memberList && memberList.length > 0) {
          this.totalMembers = memberList.length;
          this.memberProgress = Math.min((this.totalMembers / 1000) * 100, 100);
        }
      });
    }

    loadTotalDonation() {
      this.donationservice.getAllDonation().subscribe((res: any) => {
        const donationList = res.data;

        if (donationList && donationList.length > 0) {
          let totalAmount = 0;

          donationList.forEach(donation => {
            if (donation.amount) {
              totalAmount += Number(donation.amount);
            }
          });

          this.totalDonations = totalAmount;
          this.donationProgress = Math.min((this.totalDonations / 2000000) * 100, 100);
        }
      });
    }

    calculateTotalRevenue() {
      const donationObservable = this.donationservice.getAllDonation();
      const memberObservable = this.memberservice.getAllMember();

      donationObservable.subscribe((donationRes: any) => {
        const donationList = donationRes.data;
        let totalDonation = 0;

        if (donationList && donationList.length > 0) {
          donationList.forEach(donation => {
            if (donation.amount) {
              totalDonation += Number(donation.amount);
            }
          });
        }

        memberObservable.subscribe((memberRes: any) => {
          const memberList = memberRes.data;
          let totalMemberFees = 0;

          if (memberList && memberList.length > 0) {
            memberList.forEach(member => {
              if (member.fees) {
                totalMemberFees += Number(member.fees);
              }
            });
          }

          this.totalDonations = totalDonation;
          this.totalFee = totalMemberFees;

          this.totalRevenue = totalDonation + totalMemberFees;

          this.revenueProgress = Math.min((this.totalRevenue / 2000000) * 100, 100);
        });
      });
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

    onAlertDismiss() {
      this.isShowAlert = false;
    }
  }


