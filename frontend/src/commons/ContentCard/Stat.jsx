import React from 'react';
import viewIcon from '@assets/icon/iconView.svg';
import heartIcon from '@assets/icon/iconHeart.svg';
import commentIcon from '@assets/icon/iconComment.svg';
import './index.scss';

const iconMap = {
    view: viewIcon,
    like: heartIcon,
    comment: commentIcon,
};

function Stat({ iconType, value, altText }) {
    const iconSrc = iconMap[iconType] || iconType;

    return (
        <div className='stat'>
            <img className='stat__icon' src={iconSrc} alt={altText || `${iconType} icon`} />
            <span className='stat__value'>{value}</span>
        </div>
    );
}

export default Stat;
