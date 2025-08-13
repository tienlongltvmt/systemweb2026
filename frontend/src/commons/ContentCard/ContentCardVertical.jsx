import { Box } from '@mui/material';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';

export default function ContentCardVertical({ data }) {
    const cfg = variantConfig.vertical;
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <ContentCardImage
                src={data.image}
                alt={data.title}
                width={cfg.image.width}
                height={cfg.image.height}
            />
            <ContentCardText
                title={data.title}
                summary={data.summary}
                titleConfig={{ width: cfg.image.width, height: 40 }}
                summaryConfig={{ width: cfg.image.width, height: 30 }}
            />
            <ContentCardMeta
                author={data.author}
                views={data.views}
                likes={data.likes}
                comments={data.comments}
            />
        </Box>
    );
}
