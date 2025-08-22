import React from 'react';
import './index.scss';
import ContentCard from '@newCommon/ContentCard';
import { VARIANT_TYPE, SIZE } from '@newCommon/ContentCard/constant';

const Sidebar = ({ data = [] }) => {
    return (
        <div className='sidebar'>
            <h3 className='sidebar-title'>Bài viết nổi bật</h3>
            <ul className='sidebar-post-list'>
                {data?.length > 0 &&
                    data.map((item, index) => {
                        const variant =
                            index === 0 ? VARIANT_TYPE.VERTICAL : VARIANT_TYPE.HORIZONTAL;
                        const size = index === 0 ? SIZE.EXTRA : SIZE.SMALL;
                        return (
                            <li key={item.id || index} className='sidebar-post-item'>
                                <ContentCard variant={variant} data={item} size={size} />
                                <div className='divider' />
                            </li>
                        );
                    })}
            </ul>
        </div>
    );
};

export default Sidebar;
