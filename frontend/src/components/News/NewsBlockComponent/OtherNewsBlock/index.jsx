// created by vandao 18/05/2022
import CardImageComponent from '@components/News/CardImageComponent';
import { Typography } from '@material-ui/core';
import React from 'react';
import './index.scss';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { useTranslation } from 'react-i18next';

const OtherNewsBlock = (props) => {
    const { t } = useTranslation();
    const { name = t('CAC_TIN_KHAC'), data = [], loading = false } = props;
    return (
        <div className='container-other__block'>
            <div className='sub-title'>
                <Typography>{name}</Typography>
            </div>

            <div className='block'>
                {loading ? (
                    <LoadingPageComponent />
                ) : (
                    <div className='block__item'>
                        {data?.length > 0
                            ? data.map((item) => {
                                  return <CardImageComponent isContent={true} {...item} />;
                              })
                            : null}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OtherNewsBlock;
