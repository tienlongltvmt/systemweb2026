import React from 'react';
import './index.scss';

export default function ContentCardImage({ src, alt, width, height, onClick }) {
    const style = {
        maxWidth: width,
        maxHeight: height,
        // width: '100%',
        // height: 'auto',
        // objectFit: 'cover',
        borderRadius: '8px',
    };

    return (
        <img className='content-card-image' src={src} alt={alt} style={style} onClick={onClick} />
    );
}
