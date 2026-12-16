import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'app-no-encontrado',
    templateUrl: './no-encontrado.component.html',
    styleUrls: ['./no-encontrado.component.css'],

    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [RouterModule]
})
export class NoEncontradoComponent {

}
