import { Directive, ElementRef, EventEmitter, HostListener, OnDestroy, Output } from '@angular/core';

export const TEASER_SECONDS = 5;

@Directive({
    selector: 'video[hgartVideoTeaser]',
})
export class VideoTeaserDirective implements OnDestroy {
    @Output() teaserComplete = new EventEmitter<void>();
    @Output() teaserDurationChange = new EventEmitter<number>();

    private frame?: number;
    private completed = false;

    constructor(private element: ElementRef<HTMLVideoElement>) {}

    @HostListener('durationchange')
    updateDuration(): void {
        const duration = this.element.nativeElement.duration;
        if (Number.isFinite(duration) && duration > 0) {
            this.teaserDurationChange.emit(duration);
        }
    }

    @HostListener('play')
    start(): void {
        this.completed = false;
        this.cancelFrame();
        this.checkFrame();
    }

    @HostListener('pause')
    cancelFrame(): void {
        if (this.frame !== undefined) {
            this.element.nativeElement.ownerDocument.defaultView?.cancelAnimationFrame(this.frame);
            this.frame = undefined;
        }
    }

    @HostListener('timeupdate')
    checkTime(): void {
        const video = this.element.nativeElement;
        if (!this.completed && video.currentTime >= TEASER_SECONDS) {
            video.pause();
            video.currentTime = TEASER_SECONDS;
            this.finish();
        }
    }

    @HostListener('ended')
    finish(): void {
        if (this.completed) return;
        this.completed = true;
        this.cancelFrame();
        this.updateDuration();
        this.teaserComplete.emit();
    }

    ngOnDestroy(): void {
        this.cancelFrame();
    }

    private checkFrame = (): void => {
        this.frame = undefined;
        this.checkTime();
        const video = this.element.nativeElement;
        if (!video.paused && !this.completed) {
            this.frame = video.ownerDocument.defaultView?.requestAnimationFrame(this.checkFrame);
        }
    };
}
