import { provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation, withInMemoryScrolling } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { accesoInterceptor } from './app/services/acceso';
import { demoPortfolio, muestra } from './app/services/demo-portfolio';

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      ...(muestra ? [withHashLocation()] : [])),
    provideHttpClient(withInterceptors(muestra ? [demoPortfolio(muestra)] : [accesoInterceptor]))
  ]
}).catch(err => console.error(err));
