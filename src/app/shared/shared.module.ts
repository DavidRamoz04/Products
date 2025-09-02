import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { ToastComponent } from './components/toast/toast.component';
import { SkeletonComponent } from './components/skeleton/skeleton.component';
import { ImageUploaderComponent } from './components/image-uploader/image-uploader.component';
import { PaginatorComponent } from './components/paginator/paginator.component';

@NgModule({
  imports: [
    CommonModule,
    ConfirmDialogComponent,
    ToastComponent,
    SkeletonComponent,
    ImageUploaderComponent,
    PaginatorComponent
  ],
  exports: [
    CommonModule,
    ConfirmDialogComponent,
    ToastComponent,
    SkeletonComponent,
    ImageUploaderComponent,
    PaginatorComponent
  ]
})
export class SharedModule { }
