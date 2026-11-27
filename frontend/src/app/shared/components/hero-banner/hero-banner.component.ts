import { Component, input, output, InputSignal, OutputEmitterRef, CUSTOM_ELEMENTS_SCHEMA, viewChild, ElementRef, effect} from '@angular/core';
import { register } from 'swiper/element/bundle';
import { SwiperContainer } from 'swiper/element';
import { SwiperOptions } from 'swiper/types';
import {BannerSlide} from '../../models/banner.model';

register();


@Component({
  imports: [],
  selector: 'app-hero-banner',
  styleUrl: './hero-banner.component.css',
  templateUrl: './hero-banner.component.html',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class HeroBannerComponent {
  public readonly announcement: InputSignal<string> = input<string>('');

  // Accept dynamic slides from parent
  public readonly slides: InputSignal<BannerSlide[]> = input.required<BannerSlide[]>();

  public readonly ctaClicked: OutputEmitterRef<string> = output<string>();

  // Reference to the <swiper-container>
  private readonly swiperRef = viewChild<ElementRef<SwiperContainer>>('swiperContainer');


  constructor() {
    effect(() => {
      const currentSlides: BannerSlide[] = this.slides();
      if (currentSlides.length > 0) {
        setTimeout(() => this.initializeSwiper(), 0);
      }
    });
  }

  public onPrimaryClick(slideTitle: string): void {
    this.ctaClicked.emit(slideTitle);
  }

  private initializeSwiper(): void {
    const swiperEl = this.swiperRef()?.nativeElement;
    if (!swiperEl) {
      return;
    }

    const swiperParams: SwiperOptions = {
      loop: true,
      pagination: {
        clickable: true
      },
      autoplay: {
        delay: 4500,
        disableOnInteraction: false
      }
    };

    Object.assign(swiperEl, swiperParams);
    swiperEl.initialize();
  }
}
