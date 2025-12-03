import { Routes } from '@angular/router';
import { BlogListComponent } from './blog-list/blog-list.component';
import { ViewBlogComponent } from './view-blog/view-blog.component';
import { AddBlogComponent } from './add-blog/add-blog.component';
import { AddMediaComponent } from './add-media/add-media.component';



export const routes: Routes = [
    { path: 'blog-list', component: BlogListComponent },
    { path: 'view-blog', component: ViewBlogComponent },
    { path: 'add-blog', component: AddBlogComponent },
    { path: 'add-blog/:id', component: AddBlogComponent },
    { path: 'add-media', component: AddMediaComponent },

];
