import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore, { Pagination } from 'swiper';
import 'swiper/swiper-bundle.css';
import './index.scss';
import ContentCardMeta from '@newCommon/ContentCardMeta';
import icons from '@assets/icon';

SwiperCore.use([Pagination]);

const VideoCarousel = ({ data }) => {
    const dummyVideos = [
        {
            id: 1,
            title: 'Eurowindow Acoustic Night - Kết nối cảm xúc Eurowindow Acoustic Night - Kết nối cảm xúc',
            thumbnailUrl: 'https://picsum.photos/seed/vid1/600/340',
            author: 'ThuLT',
            views: 123,
            likes: 126,
        },
        {
            id: 2,
            title: 'Bản tin nội bộ số 10 | Trạng thái Bình thường mới',
            thumbnailUrl: 'https://picsum.photos/seed/vid2/600/340',
            author: 'ThuLT',
            views: 154,
            likes: 140,
        },
        {
            id: 3,
            title: 'Bản tin nội bộ số 12 | Nội bộ nhà máy Eurowindow',
            thumbnailUrl: 'https://picsum.photos/seed/vid3/600/340',
            author: 'ThuLT',
            views: 201,
            likes: 178,
        },
        {
            id: 4,
            title: 'Talkshow Eurowindow 2025 | Chiến lược phát triển bền vững',
            thumbnailUrl: 'https://picsum.photos/seed/vid4/600/340',
            author: 'ThuLT',
            views: 102,
            likes: 98,
        },
        {
            id: 5,
            title: 'Eurowindow Acoustic Night - Kết nối cảm xúc',
            thumbnailUrl: 'https://picsum.photos/seed/vid1/600/340',
            author: 'ThuLT',
            views: 123,
            likes: 126,
        },
        {
            id: 6,
            title: 'Bản tin nội bộ số 10 | Trạng thái Bình thường mới',
            thumbnailUrl: 'https://picsum.photos/seed/vid2/600/340',
            author: 'ThuLT',
            views: 154,
            likes: 140,
        },
        {
            id: 7,
            title: 'Bản tin nội bộ số 12 | Nội bộ nhà máy Eurowindow',
            thumbnailUrl: 'https://picsum.photos/seed/vid3/600/340',
            author: 'ThuLT',
            views: 201,
            likes: 178,
        },
        {
            id: 8,
            title: 'Talkshow Eurowindow 2025 | Chiến lược phát triển bền vững',
            thumbnailUrl: 'https://picsum.photos/seed/vid4/600/340',
            author: 'ThuLT',
            views: 102,
            likes: 98,
        },
    ];

    return (
        <div className='video-carousel-wrapper'>
            <div className='video-carousel-header'>
                <h2>Video EWH</h2>
                <a href='/news/videos' className='view-all'>
                    Xem tất cả &rarr;
                </a>
            </div>

            <Swiper
                spaceBetween={16}
                slidesPerView={2.5}
                pagination={{ clickable: true }}
                breakpoints={{
                    0: { slidesPerView: 1 }, // Mobile
                    600: { slidesPerView: 1.5 }, // Small tablet
                    768: { slidesPerView: 2 }, // Tablet
                    1024: { slidesPerView: 2.5 }, // Desktop
                }}
                className='video-swiper'
            >
                {dummyVideos?.length > 0 &&
                    dummyVideos.map((video) => (
                        <SwiperSlide key={video.id}>
                            <div className='video-card'>
                                <div className='video-thumbnail'>
                                    <img src={video.thumbnailUrl} alt={video.title} />
                                    <img className='play-button' src={icons.newBtnPlayVideo} />
                                </div>
                                <h3 className='video-title' title={video.title}>
                                    {video.title}
                                </h3>

                                <ContentCardMeta
                                    authorName={video.author}
                                    views={video.views}
                                    likes={video.likes}
                                    comments={12}
                                />
                            </div>
                        </SwiperSlide>
                    ))}
            </Swiper>
        </div>
    );
};

export default VideoCarousel;
