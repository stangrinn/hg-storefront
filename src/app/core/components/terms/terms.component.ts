import { Location } from '@angular/common';
import { Component } from '@angular/core';

interface TermsSection {
    title: string;
    text: string;
}

@Component({
    selector: 'hgart-terms',
    templateUrl: './terms.component.html',
    styleUrls: ['../privacy-policy/privacy-policy.component.scss'],
})
export class TermsComponent {
    readonly sections: TermsSection[] = [
        {
            title: '1. About',
            text: 'These terms apply to helenagrinshpun.art and to the artworks by Helena Grinshpun shown on it.',
        },
        {
            title: '2. No sales at the moment',
            text: 'The artworks shown here are not currently offered for sale. We are learning which works people connect with. We do not quote prices, accept orders or take payment.',
        },
        {
            title: '3. Register interest',
            text: 'Registering interest is not a purchase, an order or a reservation, and commits neither you nor Helena to anything. Helena may reply to talk about the artwork. If sales open, the terms of sale will be published here first.',
        },
        {
            title: '4. Limited editions',
            text: 'Each artwork is limited to 9 numbered pieces, 3 in each size. Every piece has a numbered certificate of authenticity signed by Helena. The edition is never reprinted.',
        },
        {
            title: '5. Copyright',
            text: 'The artworks, their images, the animations and all rights to them belong to Helena Grinshpun. You may not copy, print or share an artwork or its animation commercially.',
        },
        {
            title: '6. The HG Art app',
            text: 'The app is free and made to work with HG Art originals. We will do our best to keep it working, but cannot guarantee it on every device or forever.',
        },
        {
            title: '7. Law',
            text: 'These terms are governed by the laws of Israel.',
        },
        {
            title: '8. Contact',
            text: 'hello@helenagrinshpun.art',
        },
    ];

    constructor(private location: Location) {
    }

    goBack(): void {
        this.location.back();
    }
}
