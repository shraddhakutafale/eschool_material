import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MtxDialog } from '@ng-matero/extensions/dialog';
import { MtxGridColumn, MtxGridModule } from '@ng-matero/extensions/grid';
import { TranslateService } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';
import { PageHeaderComponent } from '@shared';
import { UserService } from 'app/routes/user/user.service';
import { ToastrService } from 'ngx-toastr';
import { AddBusinessuserComponent } from '../add-businessuser/add-businessuser.component';
import { MtxGrid } from '@ng-matero/extensions/grid';
import { AuthService } from '@core';

@Component({
  selector: 'app-businessuser-list',
  imports: [
    MatDialogModule,
        PageHeaderComponent,
        FormsModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatOptionModule,
        MtxGridModule
  ],
  templateUrl: './businessuser-list.component.html',
  styleUrl: './businessuser-list.component.scss'
})
export class BusinessuserListComponent implements OnInit {
  @ViewChild('grid') grid!: MtxGrid;

    private readonly translate = inject(TranslateService);
      private readonly dialog = inject(MtxDialog);
      private readonly userService = inject(UserService);
      private readonly toastservices = inject(ToastrService);
      private readonly authService = inject(AuthService);
      columns: MtxGridColumn[] = [
        {
          header: this.translate.stream('Name'),
          field: 'name',
          minWidth: 100,
        },
        {
          header: this.translate.stream('Mobile Number'),
          field: 'mobileNo',
          minWidth: 100,
        },
        {
          header: this.translate.stream('Email'),
          field: 'email',
          minWidth: 100,
        },
        {
          header: this.translate.stream('Password'),
          field: 'password',
          hide: true, // Hiding the password field for security
          minWidth: 120,
        },

        {
          header: this.translate.stream('Operation'),
          field: 'operation',
          minWidth: 200,
          width: '200px',
          pinned: 'right',
          type: 'button',
          buttons: [
            {
              type: 'icon',
              icon: 'edit',
              tooltip: this.translate.stream('edit'),
              click: record => this.edit(record),
            },
            {
              type: 'icon',
              color: 'warn',
              icon: 'delete',
              tooltip: this.translate.stream('delete'),
              pop: {
                title: this.translate.stream('confirm_delete'),
                closeText: this.translate.stream('close'),
                okText: this.translate.stream('ok'),
              },
              click: record => this.delete(record),
            },
          ],
        },
      ];

      list: any[] = [];
      isLoading = true;
      businessId : number = 0;

      multiSelectable = true;
      rowSelectable = true;
      hideRowSelectionCheckbox = false;
      showToolbar = true;
      columnHideable = true;
      columnSortable = true;
      columnPinnable = true;
      rowHover = false;
      rowStriped = false;
      showPaginator = true;
      expandable = false;
      columnResizable = false;

      ngOnInit() {
        this.authService.user().subscribe(user => {
          if (user) {
            this.businessId = user.businessId || 0;
            this.loadUserList();
            this.isLoading = false;
          }
        });
      }

      loadUserList() {
        const body = {
          businessId: this.businessId,
        };
        this.userService.getAllBusinessUser(body).subscribe((res: any) => {
          this.list = res.data;
        });
      }

      add() {
        const dialogRef = this.dialog.originalOpen(AddBusinessuserComponent, {
          width: '800px',
          data: {},
        });

        dialogRef.afterClosed().subscribe((updatedUser) => {
          this.loadUserList();
        });
      }

      edit(value: any) {
        const dialogRef = this.dialog.originalOpen(AddBusinessuserComponent, {
          width: '800px',
          data: value,
        });

        dialogRef.afterClosed().subscribe((updatedUser) => {
          this.loadUserList();
        });
      }




      delete(value: any) {
        this.userService.deleteUser(value).subscribe(() => {
          this.loadUserList();
        });
      }


      changeSelect(e: any) {
        console.log(e);
      }

      changeSort(e: any) {
        console.log(e);
      }

      enableRowExpandable() {
        this.columns[0].showExpand = this.expandable;
      }

}
