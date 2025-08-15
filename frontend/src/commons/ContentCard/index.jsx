import { VARIANT_TYPE } from './constant';
import ContentCardHorizontal from './ContentCardHorizontal';
import ContentCardVertical from './ContentCardVertical';
import React from 'react';

export default function ContentCard({ variant = VARIANT_TYPE.HORIZONTAL, data, size }) {
    if (variant === VARIANT_TYPE.VERTICAL) {
        return <ContentCardVertical data={data} size={size} />;
    }
    return <ContentCardHorizontal data={data} size={size} />;
}
