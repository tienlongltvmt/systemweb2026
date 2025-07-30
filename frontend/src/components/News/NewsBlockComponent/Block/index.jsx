// created by vandao 18/05/2022
import CardImageComponent from '@components/News/CardImageComponent';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { useTranslation } from 'react-i18next';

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
                        <CardImageComponent
                            medium={false}
                            isContent={false}
                            {...data[0]}
                            isShowContent={false}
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
