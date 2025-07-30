// create by vandao 17/05/2022;
import React from 'react';
import InfoViewNews from '@components/News/InfoViewNews';
import images from '@assets/images';
import './index.scss';
import clsx from 'clsx';
import { getAvatarUrl } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useLocation } from 'react-router';

const CardImageComponent = (props) => {
    const {
        avatar = '',
        medium = true,
        absolute = true,
        isContent = true,
        id,
        isBlock = false,
    } = props;
    const url = avatar ? avatar : '';
    const history = useHistory();
    const location = useLocation();
    const isNewBlock = location?.pathname?.split('/')[2]

    const backgroundImg = isNewBlock === 'block' || isBlock ? 'linear-gradient(181.18deg, rgba(0, 0, 0, 0.2) 55.2%, #000000 98.99%)': 'linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4))'
    return (
        <div className="root-card">
            <div
                className={clsx('card-container', { ['medium']: medium })}
                style={{ backgroundImage: !isContent ? `${backgroundImg},url(${url})` : '' }}
                onClick={() => history.push(`${PATH_ROUTE.newsDetail}/${id}`)} 
            >
                {isContent && <img src ={url} className='card-img'/> }
                {!isContent && absolute && (
                    <div
                        className={clsx('card-container__info', {
                            ['absolute']: absolute,
                        })}
                    >
                        <InfoViewNews
                        {...props}
                        />
                    </div>
                )}
            </div>
            {isContent && (
                <div className={clsx('card-content', { ['medium-content']: medium })}>
                    <InfoViewNews
                        last={true}
                        {...props}
                    />
                </div>
            )}
        </div>
    );
};
export default CardImageComponent;
