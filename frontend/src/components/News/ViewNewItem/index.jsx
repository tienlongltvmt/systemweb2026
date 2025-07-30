// created by vandao 16/05/2022
import React from 'react';
import './index.scss';
import * as _ from 'lodash';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import { useHistory } from 'react-router';
import InfoViewNews from '@components/News/InfoViewNews';
import clsx from 'clsx';
import { PATH_ROUTE } from '@constants/pathRoute';

const ViewNewItem = (props) => {
    const { dataFilter, id, avatar = '',small = false} = props;
    const history = useHistory();

    const onViewDetail = () => {
        history.push({
            pathname: `${PATH_ROUTE.newsDetail}/${id}`,
        });
    };

    return (
        <div className={clsx('view-news', { ['small']: small })} onClick={()=>onViewDetail()}>
            <div className="view-news__image">
                <img
                    src={avatar ? avatar : images.preview}
                    alt=""
                />
            </div>
            <InfoViewNews {...props}/>
        </div>
    );
};

export default ViewNewItem;
