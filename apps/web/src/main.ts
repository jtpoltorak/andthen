import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { rememberPlayLaunch } from './app/about/play-app';

// Before the router runs, since its redirects drop the ?source=play the Play app opens with.
rememberPlayLaunch();

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
