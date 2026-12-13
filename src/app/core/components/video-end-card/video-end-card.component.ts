import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TEASER_SECONDS } from './video-teaser.directive';

@Component({
    selector: 'hgart-video-end-card',
    templateUrl: './video-end-card.component.html',
    styleUrls: ['./video-end-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoEndCardComponent {
    @Input() duration: number | null = null;
    @Output() replay = new EventEmitter<void>();

    get teaserTime(): string {
        return this.formatTime(this.duration ? Math.min(TEASER_SECONDS, this.duration) : TEASER_SECONDS);
    }

    get fullTime(): string | null {
        return this.duration ? this.formatTime(this.duration) : null;
    }

    get progress(): number {
        return this.duration ? Math.min(TEASER_SECONDS / this.duration, 1) * 100 : 0;
    }

    private formatTime(seconds: number): string {
        const total = Math.ceil(seconds);
        return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
    }
}
