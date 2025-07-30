import React, { useEffect } from 'react';
import './index.scss';
import { useLocation } from 'react-router';
import CardInfoCommentComponent from '@components/News/CardInfoCommentComponent';
import { getListIconUsedStorage } from '@commons/storage';
import * as _ from 'lodash';

const ReviewNewsComponet = (props) => {
    const location = useLocation();
    const { state } = location;
    const [listIconUsed,setListIconUsed] = React.useState(_.uniqBy(getListIconUsedStorage(),'id'));
    const [dataPreview, setDataPreview] = React.useState();
    useEffect(() => {
        if (state) {
            const { data = {} } = state;
            setDataPreview(data);
        }
    }, [location]);
    return (
        <div className='preview-news'>
            <CardInfoCommentComponent
                {...dataPreview}
                preview={true}
                listIconUsed={listIconUsed}
                setListIconUsed={setListIconUsed}
            />
        </div>
    );
};
export default ReviewNewsComponet;