/**
 * Директива, вычисляющая координаты края объекта относительно контейнера
 */

import {
  Directive,
  HostListener,
  input,
  output
} from '@angular/core';

@Directive({
  selector: '[draggableWithin]',
  standalone: true
})
export class DraggableWithinDirective {

  draggableWithin = input.required<string>();
  onDrag = output<any>();
  
  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {

    const relativeToRef = document.getElementById(this.draggableWithin());
    if(!relativeToRef) {
      throw new Error('Не найден элемент привязки')
    }

    const parentRect = relativeToRef.getBoundingClientRect();

    let isDragging = true;

    const mouseMoveListener = (moveEvent: MouseEvent) => {
      if (!isDragging) return;
      const newX = moveEvent.clientX - parentRect.left - event.offsetX;
      const newY = moveEvent.clientY - parentRect.top - event.offsetY;
      this.onDrag.emit({newX, newY, parentRect});
    };

    const mouseUpListener = () => {
      isDragging = false;
      document.removeEventListener('mousemove', mouseMoveListener);
      document.removeEventListener('mouseup', mouseUpListener);
    };

    document.addEventListener('mousemove', mouseMoveListener);
    document.addEventListener('mouseup', mouseUpListener);
  
  }
}