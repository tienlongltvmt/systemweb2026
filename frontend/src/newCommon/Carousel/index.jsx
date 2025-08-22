import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/pagination';
import './index.scss';
import SwiperCore, { Pagination } from 'swiper';
SwiperCore.use([Pagination]);

const CommonCarousel = ({ data = [], renderItem, slidesPerView = 1 }) => {
    return (
        <div className='carousel-wrapper'>
            <Swiper
                spaceBetween={16}
                slidesPerView={slidesPerView}
                pagination={{ clickable: true }}
                modules={[Pagination]}
                breakpoints={{
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 1 },
                    768: { slidesPerView: 1 },
                    1024: { slidesPerView: 1 },
                }}
            >
                {data.map((item) => (
                    <SwiperSlide key={item.id}>
                        {renderItem ? (
                            renderItem(item)
                        ) : (
                            <div className='full-image-wrapper'>
                                <img
                                    src={item.thumbnailUrl || item.image}
                                    alt={item.id || 'slide'}
                                />
                            </div>
                        )}
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default CommonCarousel;
