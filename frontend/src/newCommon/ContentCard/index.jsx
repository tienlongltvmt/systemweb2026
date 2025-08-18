import { VARIANT_TYPE } from './constant';
import ContentCardHorizontal from './ContentCardHorizontal';
import ContentCardVertical from './ContentCardVertical';
import React from 'react';

export default function ContentCard({
    variant = VARIANT_TYPE.HORIZONTAL,
    data,
    size,
    isDisplaySummary = false,
}) {
    if (variant === VARIANT_TYPE.VERTICAL) {
        return <ContentCardVertical data={data} size={size} isDisplaySummary={isDisplaySummary} />;
    }
    return <ContentCardHorizontal data={data} size={size} isDisplaySummary={isDisplaySummary} />;
}
