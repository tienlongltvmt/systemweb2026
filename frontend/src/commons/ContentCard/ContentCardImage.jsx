import { Box } from '@mui/material';

export default function ContentCardImage({ src, alt, width, height }) {
    return (
        <Box
            component='img'
            src={src}
            alt={alt}
            sx={{
                width,
                height,
                objectFit: 'cover',
                borderRadius: '8px',
            }}
        />
    );
}
