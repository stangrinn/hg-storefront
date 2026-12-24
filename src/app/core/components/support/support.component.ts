import { Location } from '@angular/common';
import { Component } from '@angular/core';

interface FaqItem {
    question: string;
    answer: string[];
}

@Component({
    selector: 'hgart-support',
    templateUrl: './support.component.html',
    styleUrls: ['./support.component.scss'],
})
export class SupportComponent {
    openIndex: number | null = 0;

    readonly items: FaqItem[] = [
        {
            question: 'Can I buy an artwork?',
            answer: [
                'Not at the moment. We are first learning which works people connect with, so we do not quote prices, accept orders or take payment. Tap Register your interest on an artwork you love to tell Helena about it.',
            ],
        },
        {
            question: 'How does the artwork come alive?',
            answer: [
                'Download the free HG Art app, open it and point your phone camera at the artwork. In a second the painting starts to move and tell its story, with sound. After the first scan, a shortcut stays on your phone so you can bring it to life again in one tap.',
            ],
        },
        {
            question: 'Do I need an app?',
            answer: ['Yes — the free HG Art app for iPhone (iOS 14 or later). The Android version is coming soon.'],
        },
        {
            question: 'Will the app work with a copy or a photo?',
            answer: [
                'Yes. The app recognises the image through your camera, so it works with the original, a print or a picture on a screen. You can try it right here: open any artwork on this website on a computer or tablet and point your iPhone at it. It works best when the whole image is visible, well lit and free of glare.',
            ],
        },
        {
            question: 'What is it printed on?',
            answer: [
                'Gallery-quality archival giclée. Between Skins is printed on 325gsm 100% cotton Baryta paper; all other collections on 390gsm matte canvas. Pigment inks are rated to last over 100 years.',
            ],
        },
        {
            question: 'What sizes are the artworks?',
            answer: [
                'Each artwork comes in three sizes, shown on its page: 40 × 50, 60 × 75 and 80 × 100 cm, or 36 × 64, 54 × 96 and 72 × 128 cm for tall works.',
            ],
        },
        {
            question: 'Does it come framed?',
            answer: [
                'Every artwork is made ready to hang: canvases are stretched on a wooden frame, paper works are framed. This keeps the surface perfectly flat, so the artwork comes alive correctly in the app.',
            ],
        },
        {
            question: 'Is it a limited edition?',
            answer: [
                'Yes. Each artwork is limited to 9 numbered pieces — 3 in each size. The edition is never reprinted.',
            ],
        },
        {
            question: 'How is authenticity guaranteed?',
            answer: ['Every artwork comes with a numbered certificate of authenticity, signed by Helena.'],
        },
        {
            question: 'How should I care for my artwork?',
            answer: ['Keep it out of direct sunlight and away from humidity. Dust gently with a soft dry cloth.'],
        },
    ];

    constructor(private location: Location) {}

    toggleQuestion(index: number): void {
        this.openIndex = this.openIndex === index ? null : index;
    }

    isOpen(index: number): boolean {
        return this.openIndex === index;
    }

    goBack(): void {
        this.location.back();
    }
}
