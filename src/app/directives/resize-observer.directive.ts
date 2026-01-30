/**
 * Директива для отслеживания изменения размера объекта
 */
import { Directive, ElementRef, Output, EventEmitter, AfterViewInit, OnDestroy, NgZone } from '@angular/core';


export interface IResizeObserverDirectiveOnResize {
  element: HTMLElement;
  width: number;
  height: number;
}

@Directive({
  selector: '[resizeObserver]',
  standalone: true
})
export class ResizeObserverDirective implements AfterViewInit, OnDestroy {
  @Output() resizeEvent = new EventEmitter<IResizeObserverDirectiveOnResize>();
  private resizeObserver!: ResizeObserver;

  constructor(private elementRef: ElementRef, private ngZone: NgZone) {}

  ngAfterViewInit() {
    const element = this.elementRef.nativeElement;
    this.resizeObserver = new ResizeObserver(entries => {
      this.ngZone.run(() => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          this.resizeEvent.emit({ element, width, height });
        }
      });
    });
    this.resizeObserver.observe(element);
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}