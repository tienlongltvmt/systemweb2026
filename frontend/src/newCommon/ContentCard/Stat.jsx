import React from 'react';
import viewIcon from '@assets/icon/iconView.svg';
import heartIcon from '@assets/icon/iconHeart.svg';
import commentIcon from '@assets/icon/iconComment.svg';
import './index.scss';
import { STAT_TYPE } from './constant';

const iconMap = {
    [STAT_TYPE.VIEW]: viewIcon,
    [STAT_TYPE.LIKE]: heartIcon,
    [STAT_TYPE.COMMENT]: commentIcon,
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
