import ContentCardHorizontal from './ContentCardHorizontal';
import ContentCardVertical from './ContentCardVertical';

export default function ContentCard({ variant = 'horizontal', data }) {
    if (variant === 'vertical') {
        return <ContentCardVertical data={data} />;
    }
    return <ContentCardHorizontal data={data} />;
}
