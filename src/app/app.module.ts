import { NgModule }      from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule }   from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { SharedModule }     from './shared/shared.module';

import { AppComponent }           from './app.component';
import { HomeComponent }          from './pages/home/home.component';
import { LoginComponent }         from './pages/login/login.component';
import { TaskCardComponent }      from './molecules/task-card/task-card.component';
import { TaskFormComponent }      from './molecules/task-form/task-form.component';
import { SearchSortBarComponent } from './molecules/search-sort-bar/search-sort-bar.component';
import { AppHeaderComponent }     from './organisms/app-header/app-header.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    TaskCardComponent,
    TaskFormComponent,
    SearchSortBarComponent,
    AppHeaderComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    SharedModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule {}
