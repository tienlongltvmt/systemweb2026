import React from 'react';
import './index.scss';

export default function ContentCardImage({ src, alt, width, height }) {
    const style = {
        width,
        height,
        objectFit: 'cover',
        borderRadius: '8px',
    };

    return <img className='content-card-image' src={src} alt={alt} style={style} />;
}
