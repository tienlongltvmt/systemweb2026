import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/scss';
import 'swiper/scss/navigation';
import 'swiper/scss/pagination';
import './index.scss';
import { Navigation, Autoplay } from 'swiper';
import { images } from '@assets/index';
import InfoViewNews from '@components/News/InfoViewNews';
import clsx from 'clsx';
import { Typography } from '@material-ui/core';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';
import LoadingPageComponent from '@helpers/LoadingPageComponent';
import { useTranslation } from 'react-i18next';

const SliderBar = (props) => {
    const { data = [], loading = false } = props;
    const total = data?.length > 0 ? data?.length : 5;
    const history = useHistory();
    const { t } = useTranslation();

    return (
        <>
            {loading ? (
                <LoadingPageComponent />
            ) : (
                <Swiper
                    slidesPerView={1}
                    spaceBetween={50}
                    loop={true}
                    navigation={true}
                    modules={[Navigation, Autoplay]}
                    autoplay={{
                        delay: 5000,
                        disableOnInteraction: false,
                    }}
                    initialSlide={0}
                    className='mySwiper'
                >
                    {Array.isArray(data) &&
                        data?.length > 0 &&
                        data.map((item, index) => {
                            return (
                                <SwiperSlide
                                    key={index}
                                    className='swipper-slider'
                                    onClick={() =>
                                        history.push(`${PATH_ROUTE.newsDetail}/${item?.id}`)
                                    }
                                >
                                    <div
                                        className='swiper-div'
                                        style={{
                                            backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)),url(${`${item?.avatar}`})`,
                                        }}
                                    >
                                        <div className='swipper-title'>
                                            <div class='swipper-title__icon'></div>
                                            <Typography className='swipper-title__text'>
                                                {t('tin_noi_bat')}
                                            </Typography>
                                        </div>
                                        <InfoViewNews
                                            name={item?.name}
                                            count_view={item?.count_view}
                                            date_submit={item?.date_submit}
                                        />
                                        <div className='paginate'>
                                            <Typography className='text-paginate'>
                                                {`${index + 1} / ${total}`}
                                            </Typography>
                                        </div>
                                    </div>
                                </SwiperSlide>
                            );
                        })}
                </Swiper>
            )}
        </>
    );
};
export default SliderBar;
