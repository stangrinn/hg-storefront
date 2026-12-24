import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Target of the printed and on-site QR codes (`/app`). Shows a "coming soon" message until the app is
 * released; the address must stay stable because it is encoded in `assets/icons/app-qr.svg`.
 */
@Component({
    selector: 'hgart-app-download',
    templateUrl: './app-download.component.html',
    styleUrls: ['../page-state/page-state.component.scss', './app-download.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppDownloadComponent {}
