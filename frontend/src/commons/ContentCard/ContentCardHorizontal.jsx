import { Box } from '@mui/material';
import ContentCardImage from './ContentCardImage';
import ContentCardText from './ContentCardText';
import ContentCardMeta from './ContentCardMeta';
import { variantConfig } from './config';

export default function ContentCardHorizontal({ data }) {
    const cfg = variantConfig.horizontal;
    return (
        <Box sx={{ display: 'flex', gap: 2 }}>
            <ContentCardImage
                src={data.image}
                alt={data.title}
                width={cfg.image.width}
                height={cfg.image.height}
            />
            <Box>
                <ContentCardText
                    title={data.title}
                    summary={data.summary}
                    titleConfig={cfg.title}
                    summaryConfig={cfg.summary}
                />
                <ContentCardMeta
                    author={data.author}
                    views={data.views}
                    likes={data.likes}
                    comments={data.comments}
                />
            </Box>
        </Box>
    );
}
