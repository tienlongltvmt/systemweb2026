import React, { useRef } from 'react';
import './index.scss';
import ListContestNews from './ListContestNews';
import ListFavoriteNews from './ListFavoriteNews';
import ListLatestNews from './ListLatestNews';
import ListMostViewedNews from './ListMostViewedNews';
import ListBirthDayUser from './ListBirthDayUser';

const SiderNewsComponent = (props) => {
    const ref = useRef();
    return (
        <div className='sider' ref={ref}>
            <ListContestNews />
            <ListLatestNews />
            <ListFavoriteNews />
            <ListMostViewedNews />
            <ListBirthDayUser width={ref?.current?.clientWidth} />
        </div>
    );
};

export default SiderNewsComponent;
