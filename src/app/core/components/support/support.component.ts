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
            question: 'How do I buy an artwork?',
            answer: [
                'Tap Register your interest on the artwork you love and choose the size. Helena will reply personally within 48 hours with the price, availability and delivery time. No payment is taken on the site.',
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
            answer: ['No. Every HG Art edition carries its own NFC tag, so the app recognises your original piece. Photos or copies found online will not unlock its story.'],
        },
        {
            question: 'What is it printed on?',
            answer: [
                'Gallery-quality archival giclée. Between Skins is printed on 325gsm 100% cotton Baryta paper; all other collections on 390gsm matte canvas. Pigment inks are rated to last over 100 years.',
            ],
        },
        {
            question: 'What sizes are available?',
            answer: [
                'Each artwork comes in three sizes, shown on its page: 40 × 50, 60 × 75 and 80 × 100 cm, or 36 × 64, 54 × 96 and 72 × 128 cm for tall works.',
            ],
        },
        {
            question: 'Does it come framed?',
            answer: [
                'Every artwork arrives ready to hang: canvases are stretched on a wooden frame, paper works are framed. This keeps the surface perfectly flat, so the artwork comes alive correctly in the app.',
            ],
        },
        {
            question: 'Is it a limited edition?',
            answer: [
                'Yes. Each artwork is limited to 9 numbered pieces — 3 in each size. Once they are gone, it is never reprinted.',
            ],
        },
        {
            question: 'How is authenticity guaranteed?',
            answer: ['Every artwork comes with a numbered certificate of authenticity, signed by Helena.'],
        },
        {
            question: 'Do you ship internationally?',
            answer: [
                'Yes, from Cyprus to most countries. We cannot ship to countries under EU sanctions. Delivery cost and time are confirmed when Helena replies to your request; import duties and local taxes, if any, are paid by the buyer.',
            ],
        },
        {
            question: 'How long does it take?',
            answer: [
                'Each piece is printed and finished especially for you, which takes up to 21 days. It is then packed in a reinforced box and shipped with tracking.',
            ],
        },
        {
            question: 'What is your return policy?',
            answer: [
                'Each artwork is made especially for you, so we cannot accept returns. If it arrives damaged, send us a photo within 7 days and we will replace it.',
            ],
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
