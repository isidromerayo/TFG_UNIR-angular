import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-slider',
    templateUrl: './slider.component.html',
    styleUrls: ['./slider.component.css'],
    standalone: true,

    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule]
})
export class SliderComponent {
  public query_string = '';

  constructor(private readonly _route: ActivatedRoute, private readonly _router: Router) {
  }

  goSearch(){
    if (!this.query_string.trim()) {
      return;
    }
    void this._router.navigate(['/buscar/',this.query_string])
  }
}
