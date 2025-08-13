import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupportPerformanceComponent } from './support-performance.component';

describe('SupportPerformanceComponent', () => {
  let component: SupportPerformanceComponent;
  let fixture: ComponentFixture<SupportPerformanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupportPerformanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SupportPerformanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
