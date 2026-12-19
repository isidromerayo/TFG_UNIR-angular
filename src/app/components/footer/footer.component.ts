import { Component, ChangeDetectionStrategy } from '@angular/core';
import { APP_VERSION } from '../../utils/app-version';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrls: ['./footer.component.css'],

    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true
})
export class FooterComponent {
    readonly appVersion = APP_VERSION;
}
