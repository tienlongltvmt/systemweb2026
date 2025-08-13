// created by vandao 18/05/2022
import CardImageComponent from '@components/News/CardImageComponent';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { useTranslation } from 'react-i18next';
import ContentCard from '@commons/ContentCard';
import { PATH_ROUTE } from '@constants/pathRoute';

const Block = (props) => {
    const { t } = useTranslation();
    const { name = t('ket_noi_ba_mien'), data = [], loading = false } = props;

    return (
        <div className='container-block'>
            <div className='sub-title'>
                <Typography>{name}</Typography>
            </div>
            {loading ? (
                <LoadingPageComponent />
            ) : (
                <div className='block'>
                    <div className='block__right'>
                        {/* <CardImageComponent
                            medium={false}
                            isContent={false}
                            {...data[0]}
                            isShowContent={false}
                        /> */}
                        {console.log('data[0], ', data[0])}
                        {/* <ContentCard
                            variant='large'
                            imageUrl={data[0]?.avatar}
                            titleCard={data[0]?.summary}
                            authorName='LanNTD'
                            authorAvatar={data[0]?.author.avatar}
                            views={120}
                            {...data[0]}
                            likes={86}
                            comments={12}
                        /> */}
                        <ContentCard
                            imageUrl={data[0]?.avatar}
                            title={data[0]?.summary}
                            author={{ name: 'LanNTD', avatar: data[0]?.author.avatar }}
                            stats={[
                                { type: 'view', value: 120 },
                                { type: 'heart', value: 86 },
                                { type: 'comment', value: 12 },
                            ]}
                            variant='medium'
                            link={`${PATH_ROUTE.newsDetail}/${data[0]?.id}`}
                            layout='horizontal'
                        />
                    </div>
                    <div className='block__left'>
                        <CardImageComponent isContent={false} {...data[1]} isShowContent={false} />
                        <CardImageComponent isContent={false} {...data[2]} isShowContent={false} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Block;
